import { redirect } from "next/navigation";

// L'accueil du site principal renvoie vers l'espace artiste (page de présentation si non connecté).
export default function Home() {
  redirect("/link");
}
