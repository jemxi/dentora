export const siteConfig = {
  name: "Dentora",
  clinicName: "Dentora Dental Clinic",
  doctorName: "Dr. Alyssa Reyes",
  description:
    "Book dental appointments at Dentora Dental Clinic in minutes. Check the doctor's live clinic status, pick a time that fits, and manage visits from your phone.",
  address: "2F Verde Commons, 88 Katipunan Ave., Quezon City",
  phone: "+63 2 8555 0199",
  email: "hello@dentora.example",
  hours: "Mon–Fri 9:00 AM–5:00 PM · Sat 9:00 AM–1:00 PM",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
}
