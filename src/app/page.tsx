import { RecipientExperience } from "@/components/experience/RecipientExperience";
import { SAMPLE_LETTER } from "@/data/sampleLetters";

export default function HomePage() {
  return <RecipientExperience letter={SAMPLE_LETTER} />;
}
