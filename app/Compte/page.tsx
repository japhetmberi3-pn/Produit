"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cropper, { Area } from "react-easy-crop";
import AnimatedContainer from "@/app/components/AnimatedContainer";
import { useAuth } from "@/app/context/AuthContext";


import Navbar from "@/app/components/Navbar";
export default function ComptePage() {
  const router = useRouter();

  /*
  |--------------------------------------------------------------------------
  | UTILISATEUR GLOBAL
  |--------------------------------------------------------------------------
  |
  | L'utilisateur vient maintenant de AuthContext.
  | Toutes les pages qui utilisent useAuth() partageront automatiquement
  | les mêmes informations utilisateur.
  |
  */

  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(true);

  const [uploadingPhoto, setUploadingPhoto] =
    useState(false);

  const [deletingPhoto, setDeletingPhoto] =
    useState(false);

  const [photoMessage, setPhotoMessage] =
    useState<string | null>(null);

  const [photoError, setPhotoError] =
    useState<string | null>(null);

  /*
  |--------------------------------------------------------------------------
  | MODAL PHOTO
  |--------------------------------------------------------------------------
  */

  const [showPhotoModal, setShowPhotoModal] =
    useState(false);

  /*
  |--------------------------------------------------------------------------
  | ÉTATS DU RECADRAGE
  |--------------------------------------------------------------------------
  */

  const [showCropModal, setShowCropModal] =
    useState(false);

  const [selectedImage, setSelectedImage] =
    useState<string | null>(null);

  const [selectedFileName, setSelectedFileName] =
    useState("profile-photo.jpg");

  const [crop, setCrop] = useState({
    x: 0,
    y: 0,
  });

  const [zoom, setZoom] = useState(1);

  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<Area | null>(null);

  const [processingCrop, setProcessingCrop] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  /*
  |--------------------------------------------------------------------------
  | VÉRIFICATION DE SESSION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/");
      return;
    }

    setLoading(false);
  }, [router]);

  /*
  |--------------------------------------------------------------------------
  | PHOTO DE PROFIL
  |--------------------------------------------------------------------------
  */

  const hasPhoto = Boolean(
    user?.profile_photo ||
      user?.profile_photo_url
  );

  const handleAvatarClick = () => {
    if (
      uploadingPhoto ||
      deletingPhoto ||
      processingCrop
    ) {
      return;
    }

    if (hasPhoto) {
      setShowPhotoModal(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handlePhotoClick = () => {
    if (
      uploadingPhoto ||
      deletingPhoto ||
      processingCrop
    ) {
      return;
    }

    fileInputRef.current?.click();
  };

  /*
  |--------------------------------------------------------------------------
  | IMAGE RECADRÉE
  |--------------------------------------------------------------------------
  */

  const createCroppedImage = async (
    imageSrc: string,
    pixelCrop: Area
  ): Promise<Blob> => {
    const image = new Image();

    image.src = imageSrc;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();

      image.onerror = () =>
        reject(
          new Error(
            "Impossible de charger l'image."
          )
        );
    });

    const canvas =
      document.createElement("canvas");

    const outputSize = 800;

    canvas.width = outputSize;
    canvas.height = outputSize;

    const context =
      canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Impossible de préparer l'image."
      );
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    context.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      outputSize,
      outputSize
    );

    const blob = await new Promise<Blob | null>(
      (resolve) => {
        canvas.toBlob(
          resolve,
          "image/jpeg",
          0.88
        );
      }
    );

    if (!blob) {
      throw new Error(
        "Impossible de créer l'image recadrée."
      );
    }

    return blob;
  };

  /*
  |--------------------------------------------------------------------------
  | IMPORT DE LA PHOTO
  |--------------------------------------------------------------------------
  */

  const handlePhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setPhotoMessage(null);
    setPhotoError(null);

    /*
    |--------------------------------------------------------------------------
    | VALIDATION DU FORMAT
    |--------------------------------------------------------------------------
    */

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setPhotoError(
        "Format non accepté. Utilisez JPG, PNG ou WEBP."
      );

      event.target.value = "";

      return;
    }

    /*
    |--------------------------------------------------------------------------
    | TAILLE DE L'IMAGE ORIGINALE
    |--------------------------------------------------------------------------
    */

    if (file.size > 10 * 1024 * 1024) {
      setPhotoError(
        "La photo originale ne doit pas dépasser 10 Mo."
      );

      event.target.value = "";

      return;
    }

    /*
    |--------------------------------------------------------------------------
    | SESSION
    |--------------------------------------------------------------------------
    */

    const token =
      localStorage.getItem("token");

    if (!token) {
      setPhotoError(
        "Votre session a expiré. Veuillez vous reconnecter."
      );

      event.target.value = "";

      return;
    }

    /*
    |--------------------------------------------------------------------------
    | OUVERTURE DU RECADRAGE
    |--------------------------------------------------------------------------
    */

    const imageUrl =
      URL.createObjectURL(file);

    setSelectedImage(imageUrl);

    setSelectedFileName(file.name);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);

    setCroppedAreaPixels(null);

    setShowCropModal(true);
  };

  /*
  |--------------------------------------------------------------------------
  | ZONE RECADRÉE
  |--------------------------------------------------------------------------
  */

  const handleCropComplete = (
    _croppedArea: Area,
    croppedPixels: Area
  ) => {
    setCroppedAreaPixels(
      croppedPixels
    );
  };

  /*
  |--------------------------------------------------------------------------
  | ANNULER LE RECADRAGE
  |--------------------------------------------------------------------------
  */

  const handleCancelCrop = () => {
    if (processingCrop) {
      return;
    }

    if (selectedImage) {
      URL.revokeObjectURL(
        selectedImage
      );
    }

    setSelectedImage(null);

    setSelectedFileName(
      "profile-photo.jpg"
    );

    setCroppedAreaPixels(null);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);

    setShowCropModal(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /*
  |--------------------------------------------------------------------------
  | VALIDER LE RECADRAGE + UPLOAD
  |--------------------------------------------------------------------------
  */

  const handleCropConfirm = async () => {
    if (
      !selectedImage ||
      !croppedAreaPixels
    ) {
      setPhotoError(
        "Veuillez sélectionner une zone de recadrage."
      );

      return;
    }

    const token =
      localStorage.getItem("token");

    if (!token) {
      setPhotoError(
        "Votre session a expiré. Veuillez vous reconnecter."
      );

      return;
    }

    if (!user) {
      setPhotoError(
        "Utilisateur introuvable."
      );

      return;
    }

    setProcessingCrop(true);
    setUploadingPhoto(true);

    setPhotoMessage(null);
    setPhotoError(null);

    /*
    |--------------------------------------------------------------------------
    | SAUVEGARDE DE L'ANCIEN UTILISATEUR
    |--------------------------------------------------------------------------
    |
    | On garde une copie pour restaurer l'affichage si l'upload échoue.
    |
    */

    const oldUser = {
      ...user,
    };

    let previewUrl: string | null = null;

    try {
      /*
      |--------------------------------------------------------------------------
      | CRÉATION DE L'IMAGE RECADRÉE
      |--------------------------------------------------------------------------
      */

      const croppedBlob =
        await createCroppedImage(
          selectedImage,
          croppedAreaPixels
        );

      /*
      |--------------------------------------------------------------------------
      | VÉRIFICATION DE LA TAILLE FINALE
      |--------------------------------------------------------------------------
      */

      if (
        croppedBlob.size >
        2 * 1024 * 1024
      ) {
        throw new Error(
          "La photo recadrée dépasse 2 Mo. Veuillez choisir une autre zone ou réduire le zoom."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | APERÇU IMMÉDIAT
      |--------------------------------------------------------------------------
      */

      previewUrl =
        URL.createObjectURL(
          croppedBlob
        );

      setUser({
        ...user,
        profile_photo_url:
          previewUrl,
      });

      /*
      |--------------------------------------------------------------------------
      | FERMER LE RECADRAGE
      |--------------------------------------------------------------------------
      */

      setShowCropModal(false);

      /*
      |--------------------------------------------------------------------------
      | UPLOAD LARAVEL
      |--------------------------------------------------------------------------
      */

      const formData =
        new FormData();

      formData.append(
        "profile_photo",
        croppedBlob,
        "profile-photo.jpg"
      );

      const response =
        await fetch(
          `${API_URL}/profile/photo`,
          {
            method: "POST",
            headers: {
              Accept:
                "application/json",

              Authorization: `Bearer ${token}`,
            },

            body: formData,
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible de mettre à jour la photo."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | UTILISATEUR MIS À JOUR
      |--------------------------------------------------------------------------
      */

      const updatedUser = {
        ...user,
        ...(data.user || {}),

        profile_photo:
          data.profile_photo ||
          data.user?.profile_photo ||
          null,

        profile_photo_url:
          data.profile_photo_url ||
          data.user?.profile_photo_url ||
          null,
      };

      /*
      |--------------------------------------------------------------------------
      | IMPORTANT :
      | MISE À JOUR DU CONTEXTE GLOBAL
      |--------------------------------------------------------------------------
      */

      setUser(updatedUser);

      setPhotoMessage(
        "Photo de profil mise à jour avec succès."
      );

      /*
      |--------------------------------------------------------------------------
      | LIBÉRATION DE L'APERÇU TEMPORAIRE
      |--------------------------------------------------------------------------
      */

      if (previewUrl) {
        URL.revokeObjectURL(
          previewUrl
        );

        previewUrl = null;
      }
    } catch (error) {
      console.error(
        "Erreur recadrage/upload photo :",
        error
      );

      /*
      |--------------------------------------------------------------------------
      | RESTAURATION
      |--------------------------------------------------------------------------
      */

      setUser(oldUser);

      if (previewUrl) {
        URL.revokeObjectURL(
          previewUrl
        );

        previewUrl = null;
      }

      setPhotoError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant l'import de la photo."
      );
    } finally {
      if (selectedImage) {
        URL.revokeObjectURL(
          selectedImage
        );
      }

      setSelectedImage(null);

      setCroppedAreaPixels(null);

      setCrop({
        x: 0,
        y: 0,
      });

      setZoom(1);

      setProcessingCrop(false);
      setUploadingPhoto(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  /*
  |--------------------------------------------------------------------------
  | SUPPRIMER LA PHOTO
  |--------------------------------------------------------------------------
  */

  const handleDeletePhoto = async () => {
    if (
      !user?.profile_photo &&
      !user?.profile_photo_url
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        "Voulez-vous vraiment supprimer votre photo de profil ?"
      );

    if (!confirmed) {
      return;
    }

    const token =
      localStorage.getItem("token");

    if (!token) {
      setPhotoError(
        "Votre session a expiré. Veuillez vous reconnecter."
      );

      return;
    }

    setPhotoMessage(null);
    setPhotoError(null);

    setShowPhotoModal(false);

    setDeletingPhoto(true);

    try {
      const response =
        await fetch(
          `${API_URL}/profile/photo`,
          {
            method: "DELETE",

            headers: {
              Accept:
                "application/json",

              Authorization: `Bearer ${token}`,
            },
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible de supprimer la photo."
        );
      }

      const updatedUser = {
        ...user,
        ...(data.user || {}),

        profile_photo: null,
        profile_photo_url: null,
      };

      /*
      |--------------------------------------------------------------------------
      | MISE À JOUR DU CONTEXTE GLOBAL
      |--------------------------------------------------------------------------
      */

      setUser(updatedUser);

      setPhotoMessage(
        "Photo de profil supprimée avec succès."
      );
    } catch (error) {
      console.error(
        "Erreur suppression photo :",
        error
      );

      setPhotoError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant la suppression de la photo."
      );
    } finally {
      setDeletingPhoto(false);
    }
  };


  /*
  |--------------------------------------------------------------------------
  | CHARGEMENT
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page text-ink">
        <AnimatedContainer>
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />

            <p className="text-sm text-muted">
              Chargement de votre compte...
            </p>
          </div>
        </AnimatedContainer>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  /*
  |--------------------------------------------------------------------------
  | PAGE COMPTE
  |--------------------------------------------------------------------------
  */

  return (
    <main className="min-h-screen bg-page text-ink">

      {/* =================================================
          NAVIGATION
      ================================================= */}

      <Navbar />

      {/* =================================================
          CONTENU
      ================================================= */}

      <section className="relative px-5 pb-20 pt-10">


        <div className="relative mx-auto max-w-5xl">

          <AnimatedContainer delay={0.15}>
            <div className="mb-10">

              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                Espace personnel
              </p>

              <h1 className="text-4xl font-display font-semibold sm:text-5xl">
                Mon compte
              </h1>

              <p className="mt-3 text-muted">
                Gérez vos informations et
                retrouvez votre espace ShopX.
              </p>

            </div>
          </AnimatedContainer>

          {/* =================================================
              PROFIL
          ================================================= */}

          <div className="grid gap-6 lg:grid-cols-3">

            <AnimatedContainer delay={0.25}>
              <div className="rounded-xl border border-line bg-surface p-7 transition duration-300 hover:border-brand/30">

                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

                  {/* AVATAR */}

                  <div className="relative shrink-0">

                    <button
                      type="button"
                      onClick={
                        handleAvatarClick
                      }
                      disabled={
                        uploadingPhoto ||
                        deletingPhoto ||
                        processingCrop
                      }
                      className="group relative flex h-24 w-24 overflow-hidden rounded-xl bg-brand text-3xl font-display font-semibold transition duration-500 disabled:cursor-wait disabled:opacity-70 text-on-brand"
                      aria-label={
                        hasPhoto
                          ? "Voir la photo de profil"
                          : "Ajouter une photo de profil"
                      }
                    >

                      {user.profile_photo_url ? (
                        <img
                          src={
                            user.profile_photo_url
                          }
                          alt={`Photo de ${user.name}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          {user.name
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}

                      <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-semibold opacity-0 transition duration-300 group-hover:opacity-100">
                        {uploadingPhoto
                          ? "..."
                          : deletingPhoto
                          ? "..."
                          : hasPhoto
                          ? "Voir"
                          : "Ajouter"}
                      </span>

                    </button>

                    {/* CAMÉRA */}

                    <button
                      type="button"
                      onClick={
                        handlePhotoClick
                      }
                      disabled={
                        uploadingPhoto ||
                        deletingPhoto ||
                        processingCrop
                      }
                      aria-label="Changer la photo de profil"
                      className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-4 border-line bg-brand text-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60 text-on-brand"
                    >
                      
                    </button>

                    {/* INPUT */}

                    <input
                      ref={
                        fileInputRef
                      }
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={
                        handlePhotoChange
                      }
                      className="hidden"
                    />

                  </div>

                  <div className="min-w-0">

                    <div className="flex flex-wrap items-center gap-3">

                      <h2 className="text-2xl font-display font-semibold">
                        {user.name}
                      </h2>

                      <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                        En ligne
                      </span>

                    </div>

                    <p className="mt-2 break-all text-muted">
                      {user.email}
                    </p>

                    <span className="mt-4 inline-flex rounded-lg border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs font-semibold capitalize text-brand">
                      {user.role ||
                        "Client"}
                    </span>

                  </div>

                </div>

                {/* IMPORT */}

                {uploadingPhoto && (
                  <div className="mt-6 flex items-center gap-3 rounded-md border border-brand/20 bg-brand/5 px-4 py-3">

                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />

                    <p className="text-sm text-brand">
                      {processingCrop
                        ? "Préparation de votre photo..."
                        : "Import de votre photo..."}
                    </p>

                  </div>
                )}

                {deletingPhoto && (
                  <div className="mt-6 flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3">

                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-ink" />

                    <p className="text-sm text-muted">
                      Suppression de votre photo...
                    </p>

                  </div>
                )}

                {photoMessage &&
                  !uploadingPhoto &&
                  !deletingPhoto && (
                    <p className="notice notice-success mt-6">{photoMessage}</p>
                  )}

                {photoError &&
                  !uploadingPhoto &&
                  !deletingPhoto && (
                    <p role="alert" className="notice mt-6">{photoError}</p>
                  )}

                {/* BOUTONS PHOTO */}

                {hasPhoto ? (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                    <button
                      type="button"
                      onClick={
                        handlePhotoClick
                      }
                      disabled={
                        uploadingPhoto ||
                        deletingPhoto ||
                        processingCrop
                      }
                      className="rounded-md border border-line bg-surface-2 px-4 py-3 text-sm font-semibold text-ink-soft transition hover:border-brand/30 hover:bg-brand/10 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {uploadingPhoto
                        ? "Import..."
                        : "Changer"}
                    </button>

                    <button
                      type="button"
                      onClick={
                        handleDeletePhoto
                      }
                      disabled={
                        uploadingPhoto ||
                        deletingPhoto ||
                        processingCrop
                      }
                      className="rounded-md border border-danger/20 bg-danger/5 px-4 py-3 text-sm font-semibold text-danger transition hover:border-danger/40 hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingPhoto
                        ? "Suppression..."
                        : "Supprimer"}
                    </button>

                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={
                      handlePhotoClick
                    }
                    disabled={
                      uploadingPhoto ||
                      deletingPhoto ||
                      processingCrop
                    }
                    className="mt-5 w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm font-semibold text-ink-soft transition hover:border-brand/30 hover:bg-brand/10 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploadingPhoto
                      ? "Import en cours..."
                      : "Ajouter une photo"}
                  </button>
                )}

                <p className="mt-3 text-center text-xs text-muted">
                  JPG, PNG ou WEBP •
                  10 Mo maximum avant
                  recadrage
                </p>

              </div>
            </AnimatedContainer>

            {/* ID */}

            <AnimatedContainer delay={0.35}>
              <div className="rounded-xl border border-line bg-surface p-7 transition duration-300 hover:border-brand/30">

                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  Identifiant
                </p>

                <p className="mt-4 text-3xl font-display font-semibold">
                  #{user.id}
                </p>

                <p className="mt-2 text-sm text-muted">
                  Identifiant de votre
                  compte ShopX.
                </p>

              </div>
            </AnimatedContainer>

          </div>

          {/* =================================================
              INFORMATIONS
          ================================================= */}

          <AnimatedContainer delay={0.45}>
            <div className="mt-6 rounded-xl border border-line bg-surface p-7">

              <div className="mb-7">

                <h2 className="text-xl font-bold">
                  Informations personnelles
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Informations associées à
                  votre compte.
                </p>

              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div className="rounded-lg border border-line bg-surface-2 p-5 transition duration-300 hover:border-brand/20 hover:bg-brand/[0.03]">

                  <p className="text-xs uppercase tracking-wider text-muted">
                    Nom
                  </p>

                  <p className="mt-2 font-semibold">
                    {user.name}
                  </p>

                </div>

                <div className="rounded-lg border border-line bg-surface-2 p-5 transition duration-300 hover:border-brand/20 hover:bg-brand/[0.03]">

                  <p className="text-xs uppercase tracking-wider text-muted">
                    Adresse email
                  </p>

                  <p className="mt-2 break-all font-semibold">
                    {user.email}
                  </p>

                </div>

                <div className="rounded-lg border border-line bg-surface-2 p-5 transition duration-300 hover:border-brand/20 hover:bg-brand/[0.03]">

                  <p className="text-xs uppercase tracking-wider text-muted">
                    Type de compte
                  </p>

                  <p className="mt-2 font-semibold capitalize">
                    {user.role ||
                      "Client"}
                  </p>

                </div>

                <div className="rounded-lg border border-line bg-surface-2 p-5 transition duration-300 hover:border-brand/20 hover:bg-brand/[0.03]">

                  <p className="text-xs uppercase tracking-wider text-muted">
                    Statut
                  </p>

                  <div className="mt-2 flex items-center gap-2">

                    <span className="h-2 w-2 rounded-full bg-success text-on-brand" />

                    <span className="font-semibold text-success">
                      Connecté
                    </span>

                  </div>

                </div>

              </div>

            </div>
          </AnimatedContainer>

          {/* =================================================
              RACCOURCIS
          ================================================= */}

          <div className="mt-6 grid gap-4 sm:grid-cols-3">

            <AnimatedContainer delay={0.55}>
              <Link
                href="/Produits"
                className="group block rounded-lg border border-line bg-surface p-6 transition duration-300 hover:border-brand/30"
              >
                <p className="text-sm font-semibold">
                  Catalogue
                </p>

                <p className="mt-2 text-xs text-muted">
                  Découvrir les produits
                </p>

                <span className="mt-5 block text-brand transition">
                  →
                </span>
              </Link>
            </AnimatedContainer>

            <AnimatedContainer delay={0.65}>
              <Link
                href="/Panier"
                className="group block rounded-lg border border-line bg-surface p-6 transition duration-300 hover:border-brand/30"
              >
                <p className="text-sm font-semibold">
                  Mon panier
                </p>

                <p className="mt-2 text-xs text-muted">
                  Voir mes articles
                </p>

                <span className="mt-5 block text-brand transition">
                  →
                </span>
              </Link>
            </AnimatedContainer>

            <AnimatedContainer delay={0.75}>
              <Link
                href="/Commandes"
                className="group block rounded-lg border border-line bg-surface p-6 transition duration-300 hover:border-brand/30"
              >
                <p className="text-sm font-semibold">
                  Mes commandes
                </p>

                <p className="mt-2 text-xs text-muted">
                  Consulter mes achats
                </p>

                <span className="mt-5 block text-brand transition">
                  →
                </span>
              </Link>
            </AnimatedContainer>

          </div>

        </div>
      </section>

      {/* =================================================
          FOOTER
      ================================================= */}

      <AnimatedContainer delay={0.85}>
        <footer className="border-t border-line bg-surface px-5 py-10">

          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">

            <div className="font-bold text-ink">
              Shop
              <span className="text-brand">
                X
              </span>
            </div>

            <p>
              © 2026 ShopX. Tous droits réservés.
            </p>

          </div>

        </footer>
      </AnimatedContainer>

      {/* =================================================
          MODAL : APERÇU PHOTO
      ================================================= */}

      {showPhotoModal &&
        user.profile_photo_url && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-5"
            onClick={() =>
              setShowPhotoModal(false)
            }
          >

            <div
              className="relative flex max-h-[85vh] w-full max-w-md flex-col overflow-y-auto rounded-xl border border-line bg-surface p-6"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                onClick={() =>
                  setShowPhotoModal(false)
                }
                aria-label="Fermer l'aperçu"
                className="absolute right-4 top-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 text-ink-soft transition hover:bg-surface-2 hover:text-ink"
              >
                ✕
              </button>

              <h3 className="mb-5 shrink-0 text-center text-lg font-bold">
                Photo de profil
              </h3>

              <div className="mx-auto aspect-square w-full max-w-[260px] shrink-0 overflow-hidden rounded-lg border border-line">

                <img
                  src={
                    user.profile_photo_url
                  }
                  alt={`Photo de ${user.name}`}
                  className="h-full w-full object-cover"
                />

              </div>

              <div className="mt-6 grid shrink-0 grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => {
                    setShowPhotoModal(false);

                    fileInputRef.current?.click();
                  }}
                  disabled={
                    uploadingPhoto ||
                    deletingPhoto ||
                    processingCrop
                  }
                  className="rounded-md border border-line bg-surface-2 px-4 py-3 text-sm font-semibold text-ink-soft transition hover:border-brand/30 hover:bg-brand/10 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Changer
                </button>

                <button
                  type="button"
                  onClick={
                    handleDeletePhoto
                  }
                  disabled={
                    uploadingPhoto ||
                    deletingPhoto ||
                    processingCrop
                  }
                  className="rounded-md border border-danger/20 bg-danger/5 px-4 py-3 text-sm font-semibold text-danger transition hover:border-danger/40 hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Supprimer
                </button>

              </div>

            </div>

          </div>
        )}

      {/* =================================================
          MODAL : RECADRAGE
      ================================================= */}

      {showCropModal &&
        selectedImage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4">

            <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line bg-surface">

              {/* HEADER */}

              <div className="flex shrink-0 items-center justify-between border-b border-line px-6 py-4">

                <div className="min-w-0">

                  <h3 className="text-lg font-bold">
                    Recadrer votre photo
                  </h3>

                  <p className="mt-1 max-w-md truncate text-xs text-muted">
                    {selectedFileName}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={
                    handleCancelCrop
                  }
                  disabled={
                    processingCrop
                  }
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 text-muted transition hover:bg-surface-2 hover:text-ink disabled:opacity-50"
                >
                  ✕
                </button>

              </div>

              {/* CORPS SCROLLABLE */}

              <div className="flex-1 overflow-y-auto">

                {/* ZONE DE RECADRAGE */}

                <div className="relative h-[38vh] min-h-[220px] max-h-[420px] w-full bg-page">

                  <Cropper
                    image={
                      selectedImage
                    }
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    cropShape="round"
                    showGrid={true}
                    onCropChange={
                      setCrop
                    }
                    onZoomChange={
                      setZoom
                    }
                    onCropComplete={
                      handleCropComplete
                    }
                    objectFit="contain"
                    restrictPosition={
                      true
                    }
                  />

                </div>

                {/* CONTRÔLES */}

                <div className="px-6 py-5">

                  <div className="mb-5">

                    <div className="mb-2 flex items-center justify-between">

                      <label
                        htmlFor="zoom-photo"
                        className="text-sm font-semibold text-ink-soft"
                      >
                        Zoom
                      </label>

                      <span className="text-xs text-muted">
                        {zoom.toFixed(
                          1
                        )}
                        x
                      </span>

                    </div>

                    <input
                      id="zoom-photo"
                      type="range"
                      min="1"
                      max="3"
                      step="0.1"
                      value={zoom}
                      onChange={(
                        event
                      ) =>
                        setZoom(
                          Number(
                            event.target.value
                          )
                        )
                      }
                      className="w-full accent-brand"
                    />

                  </div>

                  <div className="mb-5 rounded-md border border-brand/10 bg-brand/5 px-4 py-3">

                    <p className="text-center text-xs text-muted">
                      Faites glisser l'image
                      pour choisir la partie
                      qui apparaîtra sur votre
                      profil.
                    </p>

                  </div>

                  {/* ACTIONS */}

                  <div className="grid grid-cols-2 gap-3">

                    <button
                      type="button"
                      onClick={
                        handleCancelCrop
                      }
                      disabled={
                        processingCrop
                      }
                      className="rounded-md border border-line bg-surface-2 px-4 py-3 text-sm font-semibold text-ink-soft transition hover:bg-surface-2 hover:text-ink disabled:opacity-50"
                    >
                      Annuler
                    </button>

                    <button
                      type="button"
                      onClick={
                        handleCropConfirm
                      }
                      disabled={
                        processingCrop ||
                        !croppedAreaPixels
                      }
                      className="rounded-md bg-brand px-4 py-3 text-sm font-semibold text-on-brand transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processingCrop
                        ? "Préparation..."
                        : "Utiliser cette photo"}
                    </button>

                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

    </main>
  );
}