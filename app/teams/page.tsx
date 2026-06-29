import { ContentWrapper } from "@/components/layout/content-wrapper";
import { TeamSection } from "@/components/teams/team-section";

export const metadata = {
  title: "Times | Pato League",
  description: "Lista de times cadastrados na Pato League",
};

export default function TeamsPage() {
  return (
    <ContentWrapper
      title="Times"
      subtitle="Veja todas as equipes cadastradas e crie novos times."
    >
      <TeamSection />
    </ContentWrapper>
  );
}
