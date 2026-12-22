import { Loan } from "../../../site/Loan";

export const generateStaticParams = () => ["personal-loan", "home-loan", "lap", "business-loan"].map((slug) => ({ slug }));
export default function Page() {
  return <Loan />;
}
