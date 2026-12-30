// Each row contains the prompt, correct answer and one contrasting choice.
const questions = {
  "fake-interview": ["Who is pretending to hire in a fake interview?", "Someone posing as an employer", "A genuine employer"],
  "coding-assignment": ["What does a coding assignment ask an applicant to do?", "Complete a programming task", "Write a job description"],
  "infected-device": ["What makes a device compromised by malware?", "An outsider gains control", "The owner changes a setting"],
  "stolen-credentials": ["What makes credentials stolen?", "Access information was taken from its holders", "The holder renewed access"],
  "signing-service-abuse": ["What makes use of a signing service abusive?", "Using it without permission", "Using it with permission"],
  "binance-loss": ["Whose permission is missing in an unauthorized exchange transfer?", "The exchange’s", "The job applicant’s"],
  "decline-code": ["How do you leave supplied code unexecuted?", "Decline to run it", "Run it once"],
  "revoke-credentials": ["What does revoking credentials do?", "Withdraw the access they grant", "Extend their access"],

  "developer-access": ["Who uses the developer computer in this concept?", "The wallet interface developer", "A job recruiter"],
  "frontend-change": ["What changes when a wallet frontend is altered?", "The code presenting a transaction", "The owner of the wallet"],
  "misleading-display": ["What does a misleading display misrepresent?", "The action awaiting approval", "The size of the screen"],
  "unintended-signature": ["When is an approval unintended?", "The signed action differs from the intended one", "The signed action matches the intended one"],
  "ether-loss": ["Where does ether move in a transfer?", "From a wallet to another address", "From a screen to a keyboard"],
  "restrict-developer-access": ["What does restricting computer access limit?", "Who can use the computer", "How many screens it has"],
  "review-frontend": ["What do you examine in a frontend review?", "Changes to the code that presents the interface", "The device’s storage capacity"],

  "lookalike-address": ["Which parts resemble another address in this example?", "Both ends", "Only the middle"],
  "zero-transfer": ["How much ether does a zero ETH transfer send?", "None", "One ETH"],
  "history-entry": ["What does a wallet history entry record?", "A previous transaction", "A future payment plan"],
  "unchecked-copy": ["What is missing after an unchecked address copy?", "A full destination check", "A new wallet"],
  "wbtc-loss": ["What makes a token transfer misdirected?", "It goes to the wrong destination", "It goes to the intended destination"],
  "exclude-zero": ["Which entries should this filter exclude from recipient choices?", "Zero-value transfers", "All nonzero transfers"],
  "compare-destination": ["How much of a destination should a full comparison cover?", "Every character", "Only the first and last characters"],

  "fake-offer": ["What makes this job offer fake?", "The employer is fictitious", "The employer is genuine"],
  "spyware-entry": ["What enabled the intrusion in this concept?", "Software delivered with the offer", "An approval threshold"],
  "validator-takeover": ["What do attackers control in a validator takeover?", "Actors trusted to approve transactions", "Only the transaction display"],
  "dao-signature": ["What made the additional approval available?", "A previous delegation", "A new job application"],
  "ronin-loss": ["What authorized the withdrawal in this concept?", "Compromised validators", "A wallet history entry"],
  "skip-offer-download": ["How do you skip an offer download?", "Decline the supplied document", "Download it before deciding"],
  "remove-delegation": ["What permission ends when a delegation is removed?", "Signing on another party’s behalf", "Reading a job description"],
};

export function makeQuestion(slug, definition, index) {
  const [text, answer, other] = questions[slug];
  return { text, answer, options: index % 2 ? [other, answer] : [answer, other], explain: definition };
}
