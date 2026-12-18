// One address per person: lowercase, and for Gmail ignore the dots, because
// sam.lee@gmail.com and samlee@gmail.com are the same inbox. Other providers keep
// their dots, since there john.smith and johnsmith can be two different people.
// shortcut: Gmail also ignores "+tag" (samlee+wiki@gmail.com). Strip it here if it comes up.
export function normalizeEmail(email: string): string {
  const [local, domain, ...rest] = email.trim().toLowerCase().split("@");
  if (!domain || rest.length) return email.trim().toLowerCase();
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return `${local.replaceAll(".", "")}@gmail.com`;
  }
  return `${local}@${domain}`;
}
