export const services = [
  {
    slug: "cloud-call-center-kenya", interest: "Cloud Call Center", title: "Cloud Call Center Software in Kenya",
    description: "Set up a cloud call center with IVR menus, skill-based routing, browser calling, and supervisor tools. Discuss your phone and SIP requirements with Pulse Cloud.",
    example: "#tab-voice", external: ["Sign in to Voice Cloud", "https://voice.pulsecloud.co.ke/"],
    topics: [
      ["Route calls by team and skill", "Use an IVR menu to identify why someone is calling. Send enquiries to the right queue, and plan different routing for business hours and branches."],
      ["Support office and remote agents", "Give agents browser calling and discuss call transfers, click-to-call and outbound dialing options for your operation."],
      ["Help supervisors coach agents", "Discuss live queue wallboards, call recordings and tools that let supervisors speak privately to an agent during a call."],
    ],
    prepare: "Bring your current phone numbers, estimated call volumes, team size and carrier details. We can review how to handle a migration or a new setup.",
  },
  {
    slug: "whatsapp-business-api-kenya", interest: "WhatsApp Business", title: "WhatsApp Business API in Kenya",
    description: "Use the WhatsApp Business API to support customers and send approved order confirmations, appointment reminders, and service updates.",
    example: "#tab-whatsapp",
    topics: [
      ["Make customer support easy to reach", "Give customers a familiar place to ask about orders, appointments or a service issue. Decide how incoming conversations should reach your team."],
      ["Plan your message templates", "Identify the confirmations, reminders and updates you want to send with approved templates and the customer permissions you need."],
      ["Review number and integration options", "Share how your WhatsApp number is currently registered. We can discuss onboarding, migration, or linking the channel to a business application."],
    ],
    prepare: "Tell us about the WhatsApp number you plan to use, the customer messages you want to send, and how your team handles replies.",
  },
  {
    slug: "bulk-sms-kenya", interest: "Bulk SMS", title: "Bulk SMS Services in Kenya",
    description: "Send bulk SMS reminders, notices and campaigns with Pulse Cloud. Explore branded sender IDs, delivery reporting and SMS integrations for your needs.",
    example: "#tab-sms",
    topics: [
      ["Send operational SMS", "Reach customers with appointment reminders, office closures and schedule updates. Choose the audience and timing that fit each message."],
      ["Plan a branded sender ID", "Ask how to register a sender ID in the markets you serve so recipients can recognise who sent a message."],
      ["Check SMS delivery", "Discuss the delivery information your team needs, or connect SMS to an application that generates reminders and alerts."],
    ],
    prepare: "Bring an example message, your expected monthly volume, the countries you send to, and any existing sender ID.",
  },
  {
    slug: "communications-api-kenya", interest: "Communications APIs", title: "SMS, Voice and WhatsApp API Integration",
    description: "Connect voice, bulk SMS and WhatsApp to your CRM or application with Pulse Cloud communications APIs in Kenya.",
    example: "#tab-api",
    topics: [
      ["Trigger a message from your application", "Map a business event, such as an order dispatch or a booking confirmation, to an SMS or WhatsApp message."],
      ["Link calling to your CRM", "Discuss click-to-call for staff working in your CRM so they can start a customer follow-up from the relevant record."],
      ["Plan delivery callbacks", "Define which message events your application needs to receive and what the application should do with them."],
    ],
    prepare: "Share the software you want to connect, the events that should trigger messages, and how your team tracks their outcomes.",
  },
  {
    slug: "property-management-software-kenya", interest: "LeaseMaster property management", title: "LeaseMaster Property Management Software in Kenya",
    description: "Manage rental properties with LeaseMaster. Track tenants and leases, collect rent through M-Pesa or your preferred account, and generate financial reports.",
    example: "#leasemaster", external: ["Visit LeaseMaster", "https://theleasemaster.com/"],
    topics: [
      ["Manage tenants and leases", "Keep tenant information and lease dates together across your rental portfolio. Use those records to see who occupies each property."],
      ["Choose how you collect rent", "Collect rent via M-Pesa or have tenants pay into your preferred account. Discuss how you want to track those payments."],
      ["Invoice and report", "Send invoices and generate financial reports for your properties, tenants and rental activity."],
    ],
    prepare: "Tell us how many properties you manage, how tenants pay now and what reports you use to track rent.",
  },
  {
    slug: "prepaid-wifi-hotspot-kenya", interest: "PulseLynk internet", title: "PulseLynk Prepaid Wi-Fi Hotspot Access in Kenya",
    description: "Connect at a participating PulseLynk hotspot in Kenya. Choose a prepaid Wi-Fi pass and approve your payment through M-Pesa on your phone.",
    example: "#pulselynk", external: ["Open PulseLynk", "https://pulselynk.co.ke/"],
    topics: [
      ["Choose an available internet pass", "Open PulseLynk at a participating hotspot. The portal detects the hotspot and shows the passes available there."],
      ["Approve the M-Pesa payment", "Enter your M-Pesa number, then approve the payment prompt on your phone. The portal guides you through the steps."],
      ["Get your device online", "PulseLynk connects the device after payment is confirmed. You can buy a pass without creating an account."],
    ],
    prepare: "To ask about access, tell us where you are trying to connect and whether you can see the hotspot or open the portal.",
  },
  {
    slug: "custom-software-development-kenya", interest: "Custom systems", title: "Custom Business Software Development in Kenya",
    description: "Commission custom business software for approvals, staff operations, dashboards and integrations. Pulse Cloud builds around your team's workflows.",
    example: "#custom-systems",
    topics: [
      ["Replace manual approval steps", "Map how requests are raised, reviewed and assigned. Build a workflow that shows staff who needs to act and which requests are overdue."],
      ["Give staff tools for daily operations", "Bring records, work queues and reports into a tool that reflects how different people do their jobs."],
      ["Connect the systems you use", "Identify the records and events that need to move between applications. Define which tool owns each record and who can change it."],
    ],
    prepare: "Share one process you want to fix, who handles it now, where the records live, and how you will judge whether the new system helps.",
  },
  {
    slug: "website-design-development-kenya", interest: "Website design and development", title: "Website Design and Development in Kenya",
    description: "Build a responsive company website or campaign landing page. Pulse Cloud helps present your services and gives customers a clear way to enquire.",
    example: "#websites",
    topics: [
      ["Design a website for your business", "Give each service a clear place on your site, with the information buyers need before requesting a demo or contacting sales."],
      ["Create a landing page for a campaign", "Build a page around one offer with a clear audience, a focused message and a straightforward enquiry path."],
      ["Make pages readable on phones", "Plan responsive layouts, accessible forms and page titles that reflect the terms customers use when searching for your services."],
    ],
    prepare: "Share the services you want to promote, your current site or branding, and what visitors should be able to do on launch day.",
  },
];

export const interests = [...services.map(service => service.interest), "Multiple solutions"];
export const statuses = ["New", "Contacted", "Qualified", "Won", "Closed"];
