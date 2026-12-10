import { Desk } from "@/components/desk";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { NeuralNetwork } from "@/components/neutral-network";

export default function Home() {
  return (
    <>
      <NeuralNetwork />
      <Header />
      <main id="top">
        <Desk />
      </main>
      <Footer />
    </>
  );
}