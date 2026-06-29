import { TeamDetails } from "@/components/teams/team-details";

type TeamPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TeamPage({ params }: TeamPageProps) {
  const { id } = await params;

  return <TeamDetails teamId={Number(id)} />;
}
