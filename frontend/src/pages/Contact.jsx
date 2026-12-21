import { STORE } from "../data/storeInfo";

function Contact() {
  const rows = [];

  if (STORE.phone) {
    rows.push({
      label: "Phone",
      text: `+${STORE.phone}`,
      href: `tel:+${STORE.phone}`,
    });
    rows.push({
      label: "WhatsApp",
      text: "Chat on WhatsApp",
      href: `https://wa.me/${STORE.phone}`,
    });
  }
  if (STORE.email) {
    rows.push({ label: "Email", text: STORE.email, href: `mailto:${STORE.email}` });
  }
  if (STORE.address) rows.push({ label: "Address", text: STORE.address });
  if (STORE.hours) rows.push({ label: "Shop hours", text: STORE.hours });

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        Contact Us
      </h1>

      <div className="bg-white p-6 rounded-lg shadow">
        {rows.length === 0 ? (
          <p className="text-gray-600">
            Shop ki contact details jaldi add ki jaayengi.
          </p>
        ) : (
          <div className="space-y-4">
            {rows.map((row) => (
              <div key={row.label}>
                <p className="text-sm text-gray-500">{row.label}</p>
                {row.href ? (
                  <a
                    href={row.href}
                    target={row.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="text-maroon underline"
                  >
                    {row.text}
                  </a>
                ) : (
                  <p>{row.text}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Contact;