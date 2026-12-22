// A visitor's message becomes an issue in a private repo, and GitHub emails it to the owner.
// The text goes in a code block, so it cannot mention people or load images.
export function issueFor({ text, contact }) {
  const safe = (s) => s.replace(/`/g, "'");
  return {
    title: 'Message from a visitor',
    body: ['Sent from Concierge by a visitor who pressed Send.', '', '````text', safe(text), '````', '', 'Contact:', '', '````text', safe(contact), '````'].join('\n'),
  };
}
