import { MessageCircleIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { QrCode, QrCodeFrame } from "@/components/ui/qr-code"

const contactFormUrl = "https://forms.gle/oc8eKd8YTFfVUMsr6"

export default function ContactPage() {
  return (
    <div className="info-page contact-page scrollbar-none min-h-0 flex-1 overflow-y-auto px-4 py-6 text-left md:px-8 md:py-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <header className="page-header space-y-1">
          <h1 className="m-0 text-3xl font-semibold tracking-tight text-foreground md:text-4xl" style={{ fontFamily: "BiotripCapsBold" }}>Contact Us</h1>
          <p className="text-sm text-muted-foreground">Get in touch with us.</p>
        </header>

        <section aria-labelledby="contact-heading">
          <Card className="info-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="info-card-icon rounded-lg p-2">
                  <MessageCircleIcon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <CardTitle><h2 id="contact-heading" className="m-0 text-lg font-semibold text-card-foreground">Contact Form</h2></CardTitle>
                  <CardDescription>Scan or click the QR code to open the contact form.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 text-center">
              <a
                href={contactFormUrl}
                aria-label="Open the contact form"
                className="rounded-lg bg-white p-4 outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--theme-color)]"
              >
                <QrCode value={contactFormUrl} className="[--qr-code-size:12rem]" aria-hidden="true">
                  <QrCodeFrame />
                </QrCode>
              </a>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}