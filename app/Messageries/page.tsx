"use client";
import { API_URL } from "@/lib/config";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import echo from "@/lib/echo";
import { MESSAGES_UPDATED_EVENT } from "@/lib/shop";
import { useAuth } from "@/app/context/AuthContext";

import Navbar from "@/app/components/Navbar";
interface User {
  id: number;
  name: string;
  email?: string;
  role?: string;
  profile_photo?: string | null;
  profile_photo_url?: string | null;
  is_online?: boolean;
}

interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  message: string;
  read_at: string | null;
  created_at: string;
  sender?: User;
}

interface Conversation {
  id: number;
  user_id?: number;
  admin_id?: number;

  user?: User;
  admin?: User;
  seller?: User;

  participants?: User[];

  messages?: Message[];
  unread_count?: number;
}


export default function MessageriesPage() {
  /*
   * ============================================================
   * UTILISATEUR GLOBAL
   * ============================================================
   */

  const { user } = useAuth();

  const currentUserId = user?.id ?? null;
  const currentUserRole = user?.role ?? null;

  const isAdmin = currentUserRole === "admin";

  /*
   * ============================================================
   * ÉTATS
   * ============================================================
   */

  const [conversations, setConversations] = useState<
    Conversation[]
  >([]);

  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);

  const [newMessage, setNewMessage] = useState("");

  const [loading, setLoading] = useState(true);

  const [creatingConversation, setCreatingConversation] =
    useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [admins, setAdmins] = useState<User[]>([]);

  /*
   * ============================================================
   * NOUVEAU
   * Même système de conversation pour les vendeurs et clients
   * ============================================================
   */

  const [sellers, setSellers] = useState<User[]>([]);

  const [clients, setClients] = useState<User[]>([]);

  const [contacts, setContacts] = useState<User[]>([]);

  const [showAdminList, setShowAdminList] =
    useState(false);

  const [onlineUsers, setOnlineUsers] =
    useState<User[]>([]);

  const [deletingConversation, setDeletingConversation] =
    useState(false);

  /*
   * NOUVEAU
   * Affichage de la fiche profil de l'interlocuteur
   */

  const [showProfile, setShowProfile] =
    useState(false);

  const messagesEndRef =
    useRef<HTMLDivElement | null>(null);

  /*
   * ============================================================
   * CONVERSATIONS
   * ============================================================
   */

  const fetchConversations = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Vos conversations n'ont pas pu être chargées."
        );
      }

      const data = await response.json();

      setConversations(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Erreur récupération conversations :",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUserId) {
      return;
    }

    fetchConversations();
  }, [currentUserId]);

  /*
   * ============================================================
   * ADMINISTRATEURS
   * ============================================================
   */

  const fetchAdmins = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      return [];
    }

    try {
      const response = await fetch(
        `${API_URL}/admins`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "La liste des contacts n'a pas pu être chargée."
        );
      }

      const data = await response.json();

      const adminUsers: User[] = Array.isArray(data)
        ? data
        : [];

      const filteredAdmins =
        adminUsers.filter(
          (admin) => admin.id !== currentUserId
        );

      setAdmins(filteredAdmins);

      return filteredAdmins;
    } catch (error) {
      console.error(
        "Erreur récupération administrateurs :",
        error
      );

      return [];
    }
  };

  /*
   * ============================================================
   * VENDEURS
   * ============================================================
   */

  const fetchSellers = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      return [];
    }

    try {
      const response = await fetch(
        `${API_URL}/sellers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "La liste des contacts n'a pas pu être chargée."
        );
      }

      const data = await response.json();

      const sellerUsers: User[] = Array.isArray(data)
        ? data
        : [];

      const filteredSellers =
        sellerUsers.filter(
          (seller) => seller.id !== currentUserId
        );

      setSellers(filteredSellers);

      return filteredSellers;
    } catch (error) {
      console.error(
        "Erreur récupération vendeurs :",
        error
      );

      return [];
    }
  };

  /*
   * ============================================================
   * CLIENTS
   * ============================================================
   */

  const fetchClients = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      return [];
    }

    try {
      const response = await fetch(
        `${API_URL}/clients`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "La liste des contacts n'a pas pu être chargée."
        );
      }

      const data = await response.json();

      const clientUsers: User[] = Array.isArray(data)
        ? data
        : [];

      const filteredClients =
        clientUsers.filter(
          (client) => client.id !== currentUserId
        );

      setClients(filteredClients);

      return filteredClients;
    } catch (error) {
      console.error(
        "Erreur récupération clients :",
        error
      );

      return [];
    }
  };

  /*
   * ============================================================
   * NOUVELLE CONVERSATION
   * ============================================================
   */

  const handleNewConversation = async () => {
    setShowAdminList(true);

    /*
     * CLIENT
     * Client → Admin
     * Client → Vendeur
     */
    if (currentUserRole === "client") {
      const [adminUsers, sellerUsers] =
        await Promise.all([
          fetchAdmins(),
          fetchSellers(),
        ]);

      setContacts([
        ...adminUsers,
        ...sellerUsers,
      ]);

      return;
    }

    /*
     * VENDEUR
     * Vendeur → Admin
     * Vendeur → Client
     */
    if (currentUserRole === "vendeur") {
      const [adminUsers, clientUsers] =
        await Promise.all([
          fetchAdmins(),
          fetchClients(),
        ]);

      setContacts([
        ...adminUsers,
        ...clientUsers,
      ]);

      return;
    }

    /*
     * ADMIN
     * Admin → Client
     * Admin → Vendeur
     */
    if (currentUserRole === "admin") {
      const [sellerUsers, clientUsers] =
        await Promise.all([
          fetchSellers(),
          fetchClients(),
        ]);

      setContacts([
        ...sellerUsers,
        ...clientUsers,
      ]);

      return;
    }

    setContacts([]);
  };

  /*
   * ============================================================
   * CRÉER CONVERSATION
   * ============================================================
   */

  const handleCreateConversation = async (
    contact: User
  ) => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    setCreatingConversation(true);

    try {
      const response = await fetch(
        `${API_URL}/conversations`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },

          /*
           * API générique :
           * admin / vendeur / client
           */
          body: JSON.stringify({
            participant_id: contact.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "La conversation n'a pas pu être créée."
        );
      }

      const newConversation: Conversation =
        data.conversation;

      if (!newConversation?.id) {
        throw new Error(
          "Le serveur n'a pas retourné de conversation valide."
        );
      }

      const conversationResponse = await fetch(
        `${API_URL}/conversations/${newConversation.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (conversationResponse.ok) {
        const completeConversation =
          await conversationResponse.json();

        setConversations(
          (currentConversations) => {
            const alreadyExists =
              currentConversations.some(
                (conversation) =>
                  conversation.id ===
                  completeConversation.id
              );

            if (alreadyExists) {
              return currentConversations.map(
                (conversation) =>
                  conversation.id ===
                  completeConversation.id
                    ? completeConversation
                    : conversation
              );
            }

            return [
              completeConversation,
              ...currentConversations,
            ];
          }
        );

        setSelectedConversation(
          completeConversation
        );
      } else {
        const conversationWithContact: Conversation = {
          ...newConversation,
          participants: [
            ...(user ? [user as User] : []),
            contact,
          ],
        };

        setConversations(
          (currentConversations) => [
            conversationWithContact,
            ...currentConversations,
          ]
        );

        setSelectedConversation(
          conversationWithContact
        );
      }

      setShowAdminList(false);

      /*
       * Ouvrir une conversation existante depuis
       * la liste des contacts doit aussi marquer
       * ses messages comme lus (et mettre à jour
       * le badge de la Navbar).
       */
      await handleMarkConversationAsRead(
        newConversation
      );
    } catch (error) {
      console.error(
        "Erreur création conversation :",
        error
      );
    } finally {
      setCreatingConversation(false);
    }
  };

  /*
   * ============================================================
   * MARQUER CONVERSATION LUE
   * ============================================================
   */

  const handleMarkConversationAsRead = async (
    conversation: Conversation
  ) => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/conversations/${conversation.id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData =
          await response.json().catch(() => null);

        throw new Error(
          errorData?.message ||
            "La conversation n'a pas pu être marquée comme lue."
        );
      }

      setConversations(
        (currentConversations) =>
          currentConversations.map(
            (currentConversation) =>
              currentConversation.id === conversation.id
                ? {
                    ...currentConversation,
                    unread_count: 0,
                  }
                : currentConversation
          )
      );

      /*
       * Prévenir la Navbar pour qu'elle
       * recharge le badge de la messagerie.
       */
      window.dispatchEvent(
        new Event(MESSAGES_UPDATED_EVENT)
      );

      setSelectedConversation(
        (currentConversation) => {
          if (
            !currentConversation ||
            currentConversation.id !== conversation.id
          ) {
            return currentConversation;
          }

          return {
            ...currentConversation,
            unread_count: 0,
          };
        }
      );

      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.sender_id !== currentUserId &&
          !message.read_at
            ? {
                ...message,
                read_at: new Date().toISOString(),
              }
            : message
        )
      );
    } catch (error) {
      console.error(
        "Erreur marquage conversation comme lue :",
        error
      );
    }
  };

  /*
   * ============================================================
   * SÉLECTION
   * ============================================================
   */

  const handleSelectConversation = async (
    conversation: Conversation
  ) => {
    setSelectedConversation(conversation);

    /*
     * Ferme automatiquement la fiche profil
     * lorsqu'on change de conversation.
     */
    setShowProfile(false);

    await handleMarkConversationAsRead(
      conversation
    );
  };

  const handleCloseConversation = () => {
    setSelectedConversation(null);
    setMessages([]);
    setNewMessage("");

    /*
     * Fermer également le profil.
     */
    setShowProfile(false);
  };

  /*
   * ============================================================
   * SUPPRESSION CONVERSATION
   * ============================================================
   */

  const handleDeleteConversation = async () => {
    if (!selectedConversation) {
      return;
    }

    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette conversation de votre liste ? Les messages resteront visibles pour l'autre participant."
    );

    if (!confirmed) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    setDeletingConversation(true);

    try {
      const conversationId =
        selectedConversation.id;

      const response = await fetch(
        `${API_URL}/conversations/${conversationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const data =
        await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "La conversation n'a pas pu être supprimée."
        );
      }

      setConversations(
        (currentConversations) =>
          currentConversations.filter(
            (conversation) =>
              conversation.id !== conversationId
          )
      );

      setSelectedConversation(null);
      setMessages([]);
      setNewMessage("");
      setShowProfile(false);
    } catch (error) {
      console.error(
        "Erreur suppression conversation :",
        error
      );
    } finally {
      setDeletingConversation(false);
    }
  };

  /*
   * ============================================================
   * MESSAGES
   * ============================================================
   */

  useEffect(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    }

    const fetchMessages = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/conversations/${selectedConversation.id}/messages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            "Les messages n'ont pas pu être chargés."
          );
        }

        const data = await response.json();

        setMessages(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        console.error(
          "Erreur récupération messages :",
          error
        );
      }
    };

    fetchMessages();
  }, [selectedConversation]);

  /*
   * ============================================================
   * ALLER AU DERNIER MESSAGE
   * ============================================================
   */

  useEffect(() => {
    if (!selectedConversation || messages.length === 0) {
      return;
    }

    messagesEndRef.current?.scrollIntoView({
      behavior: "auto",
      block: "end",
    });
  }, [messages, selectedConversation]);

  /*
   * ============================================================
   * NOUVEAUX MESSAGES (CANAL PRIVÉ DE L'UTILISATEUR)
   * ============================================================
   *
   * Met à jour le compteur des conversations qui ne sont
   * pas ouvertes. La conversation ouverte est gérée par
   * son propre canal (et marquée lue automatiquement).
   */

  const selectedConversationIdRef = useRef<number | null>(null);
  const conversationIdsRef = useRef<number[]>([]);

  useEffect(() => {
    selectedConversationIdRef.current =
      selectedConversation?.id ?? null;
  }, [selectedConversation]);

  useEffect(() => {
    conversationIdsRef.current = conversations.map(
      (conversation) => conversation.id
    );
  }, [conversations]);

  useEffect(() => {
    if (!echo || !currentUserId) {
      return;
    }

    const channel = echo.private(
      `App.Models.User.${currentUserId}`
    );

    const onMessageSent = (data: Message) => {
      if (
        data.sender_id === currentUserId ||
        data.conversation_id ===
          selectedConversationIdRef.current
      ) {
        return;
      }

      /*
       * Conversation inconnue (nouvelle ou masquée) :
       * on recharge la liste depuis l'API.
       */
      if (
        !conversationIdsRef.current.includes(
          data.conversation_id
        )
      ) {
        fetchConversations();
        return;
      }

      setConversations((currentConversations) =>
        currentConversations.map((conversation) =>
          conversation.id === data.conversation_id
            ? {
                ...conversation,
                unread_count:
                  (conversation.unread_count ?? 0) + 1,
              }
            : conversation
        )
      );
    };

    channel.listen(".message.sent", onMessageSent);

    return () => {
      channel.stopListening(
        ".message.sent",
        onMessageSent
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  /*
   * ============================================================
   * ECHO / TEMPS RÉEL
   * ============================================================
   */

  useEffect(() => {
    if (!echo || !currentUserId) {
      return;
    }

    const echoInstance = echo;

    const presenceChannel =
      echoInstance.join("presence.chat");

    presenceChannel.here((users: User[]) => {
      setOnlineUsers(users);
    });

    presenceChannel.joining((newUser: User) => {
      setOnlineUsers((currentUsers) => {
        if (
          currentUsers.some(
            (currentUser) =>
              currentUser.id === newUser.id
          )
        ) {
          return currentUsers;
        }

        return [...currentUsers, newUser];
      });
    });

    presenceChannel.leaving((leavingUser: User) => {
      setOnlineUsers((currentUsers) =>
        currentUsers.filter(
          (currentUser) =>
            currentUser.id !== leavingUser.id
        )
      );
    });

    if (selectedConversation) {
      echoInstance
        .private(
          `conversation.${selectedConversation.id}`
        )
        .listen(
          ".message.sent",
          (data: Message) => {
            setMessages((currentMessages) => {
              if (
                currentMessages.some(
                  (message) =>
                    message.id === data.id
                )
              ) {
                return currentMessages;
              }

              return [
                ...currentMessages,
                data,
              ];
            });

            if (
              data.sender_id !== currentUserId
            ) {
              handleMarkConversationAsRead(
                selectedConversation
              );
            }
          }
        )
        .listen(
          ".message.read",
          (data: {
            id: number;
            conversation_id: number;
            read_at: string | null;
          }) => {
            setMessages((currentMessages) =>
              currentMessages.map((message) =>
                message.id === data.id
                  ? {
                      ...message,
                      read_at: data.read_at,
                    }
                  : message
              )
            );
          }
        )
        .listen(
          ".message.deleted",
          (data: {
            id: number;
            conversation_id: number;
          }) => {
            setMessages((currentMessages) =>
              currentMessages.filter(
                (message) =>
                  message.id !== data.id
              )
            );
          }
        );
    }

    return () => {
      if (selectedConversation) {
        echoInstance.leave(
          `conversation.${selectedConversation.id}`
        );
      }

      echoInstance.leave("presence.chat");
    };
  }, [selectedConversation, currentUserId]);

  /*
   * ============================================================
   * ENVOYER MESSAGE
   * ============================================================
   */

  const handleSendMessage = async () => {
    if (!selectedConversation) {
      return;
    }

    const trimmedMessage =
      newMessage.trim();

    if (!trimmedMessage) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/conversations/${selectedConversation.id}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: trimmedMessage,
          }),
        }
      );

      if (!response.ok) {
        const errorData =
          await response.json().catch(() => null);

        throw new Error(
          errorData?.message ||
            "Votre message n'a pas été envoyé. Réessayez."
        );
      }

      const data = await response.json();

      if (data.data) {
        setMessages((currentMessages) => {
          if (
            currentMessages.some(
              (message) =>
                message.id === data.data.id
            )
          ) {
            return currentMessages;
          }

          return [
            ...currentMessages,
            data.data,
          ];
        });
      }

      setNewMessage("");
    } catch (error) {
      console.error(
        "Erreur envoi message :",
        error
      );
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSendMessage();
    }
  };

  /*
   * ============================================================
   * MESSAGE LU
   * ============================================================
   */

  const handleMarkAsRead = async (
    message: Message
  ) => {
    if (!currentUserId) {
      return;
    }

    if (message.sender_id === currentUserId) {
      return;
    }

    if (message.read_at) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/messages/${message.id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Le message n'a pas pu être marqué comme lu."
        );
      }

      setMessages((currentMessages) =>
        currentMessages.map(
          (currentMessage) =>
            currentMessage.id === message.id
              ? {
                  ...currentMessage,
                  read_at:
                    new Date().toISOString(),
                }
              : currentMessage
        )
      );
    } catch (error) {
      console.error(
        "Erreur message lu :",
        error
      );
    }
  };

  /*
   * ============================================================
   * SUPPRIMER MESSAGE
   * ============================================================
   */

  const handleDeleteMessage = async (
    message: Message
  ) => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/messages/${message.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData =
          await response.json().catch(() => null);

        throw new Error(
          errorData?.message ||
            "Le message n'a pas pu être supprimé."
        );
      }

      setMessages((currentMessages) =>
        currentMessages.filter(
          (currentMessage) =>
            currentMessage.id !== message.id
        )
      );
    } catch (error) {
      console.error(
        "Erreur suppression message :",
        error
      );
    }
  };

  /*
   * ============================================================
   * HELPERS
   * ============================================================
   */

  const isUserOnline = (
    userId: number | undefined
  ) => {
    if (!userId) {
      return false;
    }

    return onlineUsers.some(
      (onlineUser) =>
        onlineUser.id === userId
    );
  };

  /*
   * ============================================================
   * INTERLOCUTEUR
   *
   * On utilise maintenant participants.
   *
   * Cela permet :
   *
   * CLIENT  ↔ ADMIN
   * CLIENT  ↔ VENDEUR
   * VENDEUR ↔ ADMIN
   *
   * sans changer le design.
   * ============================================================
   */

  const getConversationUser = (
    conversation: Conversation
  ): User | undefined => {
    /*
     * Nouveau système
     */
    if (conversation.participants?.length) {
      const otherParticipant =
        conversation.participants.find(
          (participant) =>
            participant.id !== currentUserId
        );

      if (otherParticipant) {
        return otherParticipant;
      }
    }

    /*
     * Compatibilité avec les anciennes conversations
     */
    if (
      conversation.user &&
      conversation.user.id !== currentUserId
    ) {
      return conversation.user;
    }

    if (
      conversation.admin &&
      conversation.admin.id !== currentUserId
    ) {
      return conversation.admin;
    }

    if (
      conversation.seller &&
      conversation.seller.id !== currentUserId
    ) {
      return conversation.seller;
    }

    return undefined;
  };

  const getUnreadCount = (
    conversation: Conversation
  ) => {
    return conversation.unread_count ?? 0;
  };

  /*
   * ============================================================
   * RECHERCHE
   *
   * Avant : uniquement Admin
   *
   * Maintenant : tous les interlocuteurs.
   * ============================================================
   */

  const filteredConversations =
    conversations.filter((conversation) => {
      const search = searchTerm
        .trim()
        .toLowerCase();

      if (!search) {
        return true;
      }

      const otherUser =
        getConversationUser(conversation);

      const userName =
        otherUser?.name
          ?.toLowerCase() ?? "";

      const userEmail =
        otherUser?.email
          ?.toLowerCase() ?? "";

      const userRole =
        otherUser?.role
          ?.toLowerCase() ?? "";

      return (
        userName.includes(search) ||
        userEmail.includes(search) ||
        userRole.includes(search)
      );
    });

  const totalUnread = conversations.reduce(
    (total, conversation) =>
      total + getUnreadCount(conversation),
    0
  );

  const selectedUser = selectedConversation
    ? getConversationUser(selectedConversation)
    : undefined;

  const selectedUserOnline = selectedUser
    ? isUserOnline(selectedUser.id)
    : false;

  /*
   * ============================================================
   * RENDU
   * ============================================================
   */

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="flex h-screen flex-col overflow-hidden">

        {/* =====================================================
            NAVIGATION SHOPX
        ====================================================== */}

        <Navbar />

        {/* =====================================================
            ESPACE MESSAGERIE
        ====================================================== */}

        <div className="flex min-h-0 flex-1">

          {/* ===================================================
              SIDEBAR
          ==================================================== */}

          <aside className="flex w-full shrink-0 flex-col border-r border-line bg-surface md:w-[340px]">

            {/* SIDEBAR HEADER */}

            <div className="border-b border-line p-5">

              <div className="mb-5 flex items-start justify-between">

                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight">
                      Messageries
                    </h1>
                  </div>

                </div>

              </div>

              {/* STAT */}

              <div className="mb-4 grid grid-cols-2 gap-2">

                <div className="rounded-md border border-line bg-surface p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Discussions
                  </p>

                  <p className="mt-1 text-lg font-bold">
                    {conversations.length}
                  </p>
                </div>

                <div className="rounded-md border border-brand/10 bg-brand/[0.04] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Non lus
                  </p>

                  <p className="mt-1 text-lg font-bold text-brand">
                    {totalUnread}
                  </p>
                </div>

              </div>

              {/* RECHERCHE */}

              <div className="relative mb-3">

                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  ⌕
                </span>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(
                      event.target.value
                    )
                  }
                  placeholder="Rechercher un utilisateur..."
                  className="w-full rounded-md border border-line bg-surface py-3 pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/40 focus:bg-brand/[0.03]"
                />

              </div>

              {/* NOUVELLE CONVERSATION */}

              <button
                type="button"
                onClick={handleNewConversation}
                className="group relative w-full overflow-hidden rounded-md border border-brand/20 bg-brand/10 px-4 py-3 text-sm font-bold text-ink transition hover:border-brand/40"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <span className="text-lg text-brand">
                    ＋
                  </span>
                  Nouvelle conversation
                </span>

                <span className="absolute inset-0 -translate-x-full bg-transparent transition duration-700 group-hover:translate-x-full" />
              </button>
            </div>

            {/* CHOIX CONTACT */}

            {showAdminList && (
              <div className="border-b border-line bg-surface p-4">

                <div className="mb-3 flex items-center justify-between">

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-brand">
                      Nouvelle discussion
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Sélectionnez un interlocuteur
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowAdminList(false)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition hover:border-ink/20 hover:text-ink"
                  >
                    ✕
                  </button>
                </div>

                {contacts.length === 0 ? (
                  <div className="rounded-md border border-line bg-surface p-4 text-center">
                    <p className="text-sm text-muted">
                      Aucun utilisateur disponible.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {contacts.map((contact) => (
                      <button
                        key={`${contact.role}-${contact.id}`}
                        type="button"
                        disabled={
                          creatingConversation
                        }
                        onClick={() =>
                          handleCreateConversation(
                            contact
                          )
                        }
                        className="group flex w-full items-center gap-3 rounded-md border border-line bg-surface p-3 text-left transition hover:border-brand/30 hover:bg-brand/[0.06] disabled:opacity-50"
                      >

                        {/* AVATAR */}

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-brand/20 font-bold text-brand ring-1 ring-brand/20">

                          {contact.profile_photo_url ? (
                            <img
                              src={
                                contact.profile_photo_url
                              }
                              alt={contact.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            contact.name
                              .charAt(0)
                              .toUpperCase()
                          )}

                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">
                            {contact.name}
                          </p>

                          <p className="text-[11px] text-muted">
                            {contact.role ===
                            "admin"
                              ? "Administrateur ShopX"
                              : contact.role ===
                                "vendeur"
                              ? "Vendeur ShopX"
                              : "Client ShopX"}
                          </p>
                        </div>

                        <span className="ml-auto text-muted transition group-hover:text-brand">
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* LISTE */}

            <div className="min-h-0 flex-1 overflow-y-auto">

              {loading ? (
                <div className="flex h-40 items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />

                    <p className="text-xs text-muted">
                      Chargement des discussions...
                    </p>
                  </div>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="px-6 py-16 text-center">

                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg border border-line bg-surface text-2xl text-muted">
                    ◇
                  </div>

                  <p className="text-sm font-semibold text-muted">
                    {searchTerm.trim()
                      ? "Aucun utilisateur trouvé."
                      : "Aucune conversation."}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Commencez une nouvelle discussion.
                  </p>

                </div>
              ) : (
                filteredConversations.map(
                  (conversation) => {
                    const otherUser =
                      getConversationUser(
                        conversation
                      );

                    const unreadCount =
                      getUnreadCount(
                        conversation
                      );

                    const online =
                      isUserOnline(
                        otherUser?.id
                      );

                    const active =
                      selectedConversation?.id ===
                      conversation.id;

                    return (
                      <button
                        key={conversation.id}
                        type="button"
                        onClick={() =>
                          handleSelectConversation(
                            conversation
                          )
                        }
                        className={`group relative flex w-full items-center gap-3 border-b border-line px-4 py-4 text-left transition ${
                          active
                            ? "bg-brand/[0.06]"
                            : "hover:bg-surface"
                        }`}
                      >

                        {/* BARRE ACTIVE */}

                        {active && (
                          <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-r-full bg-brand text-on-brand" />
                        )}

                        {/* AVATAR */}

                        <div
                          className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg font-bold ${
                            active
                              ? "bg-brand/20 text-brand ring-1 ring-brand/30"
                              : "bg-surface-2 text-muted ring-1 ring-line"
                          }`}
                        >

                          {otherUser?.profile_photo_url ? (
                            <img
                              src={
                                otherUser.profile_photo_url
                              }
                              alt={otherUser.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            otherUser?.name
                              ?.charAt(0)
                              .toUpperCase() ?? "?"
                          )}

                          {online && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-line bg-success text-on-brand" />
                          )}

                        </div>

                        {/* INFOS */}

                        <div className="min-w-0 flex-1">

                          <div className="flex items-center justify-between gap-2">

                            <p className="truncate text-sm font-bold text-ink">
                              {otherUser?.name ??
                                "Utilisateur"}
                            </p>

                            {unreadCount > 0 && (
                              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-on-brand ">
                                {unreadCount}
                              </span>
                            )}
                          </div>

                          <div className="mt-1 flex items-center gap-2">

                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                online
                                  ? "bg-success text-on-brand"
                                  : "bg-surface-2"
                              }`}
                            />

                            <p
                              className={`text-[11px] ${
                                online
                                  ? "text-success"
                                  : "text-muted"
                              }`}
                            >
                              {online
                                ? "En ligne"
                                : "Hors ligne"}
                            </p>
                          </div>

                        </div>
                      </button>
                    );
                  }
                )
              )}
            </div>
          </aside>

          {/* ===================================================
              CHAT
          ==================================================== */}

          <main className="relative hidden min-w-0 flex-1 flex-col overflow-hidden bg-surface md:flex">


            {!selectedConversation ? (
              <div className="relative flex flex-1 items-center justify-center">

                <div className="max-w-md px-6 text-center">

                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    Aucune conversation ouverte
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Choisissez une conversation dans la liste, ou écrivez à un vendeur.
                  </p>

                  <button
                    type="button"
                    onClick={handleNewConversation}
                    className="mt-5 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover"
                  >
                    Nouvelle conversation
                  </button>

                </div>
              </div>
            ) : (
              <>

                {/* ============================================
                    HEADER CHAT
                ============================================= */}

                <header className="relative flex shrink-0 items-center gap-3 border-b border-line bg-surface px-5 py-4">

                  {/* ==================================================
                      AVATAR + NOM CLIQUABLES
                  =================================================== */}

                  <button
                    type="button"
                    onClick={() =>
                      setShowProfile(true)
                    }
                    className="group flex min-w-0 flex-1 items-center gap-3 text-left"
                    title="Voir le profil"
                  >

                    {/* AVATAR INTERLOCUTEUR */}

                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand/20 font-bold text-brand ring-1 ring-brand/20 transition group-hover:ring-brand/50">

                      {selectedUser?.profile_photo_url ? (
                        <img
                          src={
                            selectedUser.profile_photo_url
                          }
                          alt={selectedUser.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        selectedUser?.name
                          ?.charAt(0)
                          .toUpperCase() ?? "?"
                      )}

                      {selectedUserOnline && (
                        <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-line bg-success text-on-brand" />
                      )}

                    </div>

                    {/* NOM / STATUT */}

                    <div className="min-w-0 flex-1">

                      <div className="flex items-center gap-2">

                        <h2 className="truncate text-sm font-bold text-ink transition group-hover:text-brand">
                          {selectedUser?.name ??
                            "Utilisateur"}
                        </h2>

                        {selectedUserOnline && (
                          <span className="hidden rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-success sm:inline-block">
                            En ligne
                          </span>
                        )}

                      </div>

                      <p className="mt-0.5 text-[11px] text-muted">
                        {selectedUserOnline
                          ? "Disponible maintenant"
                          : "Hors ligne"}
                      </p>

                    </div>

                    {/* INDICATEUR PROFIL */}

                    <span className="hidden rounded-lg border border-line bg-surface px-2 py-1 text-[10px] font-semibold text-muted transition group-hover:border-brand/20 group-hover:bg-brand/[0.05] group-hover:text-brand sm:block">
                      Voir le profil
                    </span>

                  </button>

                  {/* ACTIONS */}

                  <div className="flex shrink-0 items-center gap-2">

                    <button
                      type="button"
                      onClick={
                        handleCloseConversation
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-muted transition hover:border-ink/20 hover:bg-surface-2 hover:text-ink"
                      title="Fermer"
                    >
                      ×
                    </button>

                    <button
                      type="button"
                      onClick={
                        handleDeleteConversation
                      }
                      disabled={
                        deletingConversation
                      }
                      className="hidden h-9 items-center gap-2 rounded-md border border-danger/10 bg-danger/[0.05] px-3 text-xs font-bold text-danger transition hover:border-danger/30 hover:bg-danger/10 sm:flex"
                    >
                      {deletingConversation
                        ? "Suppression..."
                        : "Supprimer"}
                    </button>

                  </div>
                </header>

                {/* ============================================
                    FICHE PROFIL
                ============================================= */}

                {showProfile && selectedUser && (
                  <div
                    className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
                    onClick={() =>
                      setShowProfile(false)
                    }
                  >
                    <div
                      className="relative max-h-full w-full max-w-sm overflow-y-auto rounded-xl border border-line bg-surface"
                      onClick={(event) =>
                        event.stopPropagation()
                      }
                    >
                      {/* BACKGROUND PROFILE */}

                      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 overflow-hidden">
                        <div className="absolute -left-10 -top-16 h-40 w-40 rounded-full bg-brand/[0.12]" />
                        <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-brand/[0.14]" />
                      </div>

                      {/* BOUTON FERMER */}

                      <button
                        type="button"
                        onClick={() =>
                          setShowProfile(false)
                        }
                        className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface-2 text-sm text-muted transition hover:border-ink/20 hover:text-ink"
                        title="Fermer"
                        aria-label="Fermer le profil"
                      >
                        ✕
                      </button>

                      <div className="relative px-5 pb-5 pt-6">

                        {/* PHOTO + NOM */}

                        <div className="flex flex-col items-center text-center">
                          <div className="relative">
                            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-line bg-brand/20 text-3xl font-display font-semibold text-brand ring-4 ring-line">
                              {selectedUser.profile_photo_url ? (
                                <img
                                  src={
                                    selectedUser.profile_photo_url
                                  }
                                  alt={
                                    selectedUser.name
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                selectedUser.name
                                  .charAt(0)
                                  .toUpperCase()
                              )}
                            </div>

                            <span
                              className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-surface ${
                                selectedUserOnline
                                  ? "bg-success"
                                  : "bg-surface-2"
                              }`}
                            />
                          </div>

                          <h3 className="mt-3 max-w-full truncate text-xl font-display font-semibold tracking-tight text-ink">
                            {selectedUser.name}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                            <span className="rounded-full border border-brand/20 bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                              {selectedUser.role ===
                              "admin"
                                ? "Administrateur"
                                : selectedUser.role ===
                                  "vendeur"
                                ? "Vendeur"
                                : "Client"}
                            </span>

                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                selectedUserOnline
                                  ? "border-success/20 bg-success/10 text-success"
                                  : "border-line bg-surface text-muted"
                              }`}
                            >
                              {selectedUserOnline
                                ? "En ligne"
                                : "Hors ligne"}
                            </span>
                          </div>
                        </div>

                        {/* INFORMATIONS */}

                        <dl className="mt-5 divide-y divide-line rounded-lg border border-line bg-surface-2 text-sm">
                          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                            <dt className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-muted">
                              Email
                            </dt>
                            <dd
                              className="min-w-0 truncate font-semibold text-ink"
                              title={selectedUser.email || undefined}
                            >
                              {selectedUser.email ||
                                "Non renseigné"}
                            </dd>
                          </div>

                          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                            <dt className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-muted">
                              Identifiant
                            </dt>
                            <dd className="font-semibold text-ink">
                              #{selectedUser.id}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================
                    MESSAGES
                ============================================= */}

                <div className="relative min-h-0 flex-1 overflow-y-auto px-5 py-6">

                  <div className="mx-auto flex max-w-4xl flex-col gap-1.5">

                    {messages.length === 0 ? (
                      <div className="flex h-full min-h-[400px] items-center justify-center">

                        <div className="text-center">


                          <p className="text-sm font-semibold text-muted">
                            Aucun message pour le moment.
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            Envoyez le premier message.
                          </p>

                        </div>

                      </div>
                    ) : (
                      messages.map((message) => {
                        const isMine =
                          message.sender_id ===
                          currentUserId;

                        return (
                          <div
                            key={message.id}
                            className={`group flex ${
                              isMine
                                ? "justify-end"
                                : "justify-start"
                            }`}
                            onMouseEnter={() =>
                              handleMarkAsRead(
                                message
                              )
                            }
                          >

                            <div
                              className={`relative max-w-[75%] rounded-2xl px-3 py-1.5 sm:max-w-[60%] ${
                                isMine
                                  ? "rounded-br-sm bg-brand text-on-brand"
                                  : "rounded-bl-sm border border-line bg-surface-2 text-ink"
                              }`}
                            >
                              {/* Texte + heure sur la même ligne si la place le permet */}
                              <div className="flex flex-wrap items-end justify-end gap-x-2">
                                <p className="min-w-0 whitespace-pre-wrap break-words text-sm leading-5">
                                  {message.message}
                                </p>

                                <span
                                  className={`flex shrink-0 items-center gap-1 text-[10px] leading-4 ${
                                    isMine
                                      ? "text-on-brand/70"
                                      : "text-muted"
                                  }`}
                                >
                                  {new Date(
                                    message.created_at
                                  ).toLocaleTimeString(
                                    "fr-FR",
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}

                                  {isMine && (
                                    <span
                                      className={
                                        message.read_at
                                          ? "font-bold"
                                          : ""
                                      }
                                      title={
                                        message.read_at
                                          ? "Lu"
                                          : "Envoyé"
                                      }
                                    >
                                      {message.read_at
                                        ? "✓✓"
                                        : "✓"}
                                    </span>
                                  )}
                                </span>
                              </div>

                              {/* Supprimer : à côté de la bulle, visible au survol */}
                              {(
                                isMine ||
                                currentUserRole ===
                                  "admin"
                              ) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteMessage(
                                      message
                                    )
                                  }
                                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] text-muted opacity-0 transition hover:text-danger focus:opacity-100 group-hover:opacity-100 ${
                                    isMine
                                      ? "right-full mr-1"
                                      : "left-full ml-1"
                                  }`}
                                  title="Supprimer le message"
                                >
                                  Supprimer
                                </button>
                              )}
                            </div>

                          </div>
                        );
                      })
                    )}

                    <div ref={messagesEndRef} />

                  </div>
                </div>

                {/* ============================================
                    COMPOSER
                ============================================= */}

                <div className="relative shrink-0 border-t border-line bg-surface p-4">

                  <div className="mx-auto flex max-w-4xl items-center gap-3">

                    <div className="relative flex-1">

                      <input
                        type="text"
                        value={newMessage}
                        onChange={(event) =>
                          setNewMessage(
                            event.target.value
                          )
                        }
                        onKeyDown={handleKeyDown}
                        placeholder="Écrivez votre message..."
                        className="w-full rounded-lg border border-line bg-surface-2 px-4 py-3.5 pr-12 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/30 focus:bg-brand/[0.025]"
                      />

                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted">
                        ↵
                      </span>

                    </div>

                    <button
                      type="button"
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="group flex h-12 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-bold text-ink transition disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:scale-100"
                    >
                      <span className="hidden sm:block">
                        Envoyer
                      </span>

                      <span className="text-lg">
                        →
                      </span>
                    </button>

                  </div>

                  <p className="mx-auto mt-2 hidden max-w-4xl text-[9px] uppercase tracking-wider text-muted sm:block">
                    Entrée pour envoyer • Communication sécurisée ShopX
                  </p>

                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}