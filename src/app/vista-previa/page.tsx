import { notFound } from "next/navigation";
import Carta from "./carta";

export default function PreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Carta />;
}
