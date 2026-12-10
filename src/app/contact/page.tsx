import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, MapPin, Clock, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { resolveContactInfo } from "@/lib/contact";

export default async function ContactPage() {
  let contact: Awaited<ReturnType<typeof prisma.contactInfo.findFirst>> = null;
  try {
    contact = await prisma.contactInfo.findFirst({ where: { id: "singleton" } });
  } catch {
    // BD inaccessible — on utilise les fallbacks
  }

  const resolved = resolveContactInfo(contact);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <WhatsAppButton variant="floating" number={resolved.whatsappNumber} message={resolved.whatsappMsg} />

      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center space-y-4 mb-16">
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground">
              Contactez-Nous
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Notre équipe est à votre disposition pour répondre à toutes vos questions
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Information */}
            <div className="space-y-8">
              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle className="text-2xl font-serif">Informations de Contact</CardTitle>
                  <CardDescription>N'hésitez pas à nous contacter par le moyen qui vous convient le mieux</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-accent/10">
                      <MapPin className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Adresses</h3>
                      <p className="text-muted-foreground whitespace-pre-line">{resolved.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-accent/10">
                      <Phone className="w-6 h-6 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Téléphone</h3>
                      <div className="space-y-2.5">
                        {resolved.phones.map((phone) => (
                          <div key={phone.telHref} className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-accent/15 text-accent">
                                {phone.country}{phone.city ? ` (${phone.city})` : ""}
                              </span>
                              <a
                                href={phone.telHref}
                                className="text-muted-foreground hover:text-accent transition-smooth font-medium"
                                title={`Appeler le cabinet (${phone.country})`}
                              >
                                {phone.display}
                              </a>
                            </div>
                            <a
                              href={phone.whatsappHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                              title={`Contacter sur WhatsApp (${phone.country})`}
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-accent/10">
                      <Mail className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Email</h3>
                      <div className="space-y-1">
                        {resolved.emails.map((email) => (
                          <a
                            key={email}
                            href={`mailto:${email}`}
                            className="block text-muted-foreground hover:text-accent transition-smooth"
                          >
                            {email}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-accent/10">
                      <Clock className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Horaires d'ouverture</h3>
                      <p className="text-muted-foreground">
                        Lundi - Vendredi: 9h00 - 18h00<br />
                        Samedi: Sur rendez-vous<br />
                        Dimanche: Fermé
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft border-border bg-gradient-to-br from-accent/5 to-accent/10">
                <CardContent className="pt-6">
                  <h3 className="text-xl font-serif font-bold mb-4">Contact Rapide via WhatsApp</h3>
                  <p className="text-muted-foreground mb-4">
                    Pour une réponse rapide, contactez-nous directement sur WhatsApp
                  </p>
                  <WhatsAppButton 
                    number={resolved.whatsappNumber}
                    message={resolved.whatsappMsg}
                    className="w-full"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <Card className="shadow-soft border-border">
              <CardHeader>
                <CardTitle className="text-2xl font-serif">Envoyez-nous un Message</CardTitle>
                <CardDescription>Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais</CardDescription>
              </CardHeader>
              <CardContent>
                <ContactForm subject="Demande de contact depuis le site web" />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
