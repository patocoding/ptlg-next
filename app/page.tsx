import { ContentWrapper } from "@/components/layout/content-wrapper";
import { PlayerProfile } from "@/components/players/player-profile";
import { ReceivedTeamInvites } from "@/components/teams/received-team-invites";
import { SentTeamApplications } from "@/components/teams/sent-team-applications";
import { TeamSection } from "@/components/teams/team-section";
import { BannerCarousel } from "@/components/ui/banner-carousel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const homeBanners = [
  {
    src: "/banners/society.svg",
    alt: "Banner de Futebol Society da Pato League",
    title: "Futebol Society",
    subtitle: "Organize jogadores, times e partidas do campeonato.",
  },
  {
    src: "/banners/basketball.svg",
    alt: "Banner de Basquete da Pato League",
    title: "Basquete",
    subtitle: "Acompanhe atletas, jogos e rankings da temporada.",
  },
  {
    src: "/banners/championship.svg",
    alt: "Banner de campeonato da Pato League",
    title: "Pato League",
    subtitle: "Tudo que sua liga precisa em uma única plataforma.",
  },
];

export default function Home() {
  return (
    <ContentWrapper
      title="Início"
      subtitle="Gerencie a Pato League, acompanhe modalidades e organize seus campeonatos."
      contentClassName="space-y-8"
    >
      <BannerCarousel items={homeBanners} />

      <PlayerProfile />

      <ReceivedTeamInvites />

      <SentTeamApplications />

      <TeamSection />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Jogadores</CardTitle>
            <CardDescription>Cadastre e acompanhe atletas da liga.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Centralize dados dos participantes e facilite a montagem dos times.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Modalidades</CardTitle>
            <CardDescription>Society e Basquete em um só lugar.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Cada usuário pode escolher seu esporte favorito ao criar a conta.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Campeonatos</CardTitle>
            <CardDescription>Organização para a temporada inteira.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Prepare tabelas, partidas e rankings conforme a liga evoluir.
            </p>
          </CardContent>
        </Card>
      </div>
    </ContentWrapper>
  );
}
