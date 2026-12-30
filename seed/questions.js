// Prompt, choices in display order, zero-based answer position and feedback.
const questions = {
  "fake-interview": [
    "A recruiter sends you an unexpected video invite. How can you check who they work for?",
    ["Ask for a staff photo", "Call HR through official channels", "Read their profile comments"], 1,
    "An independent call can confirm whether the person represents the company."],
  "coding-assignment": [
    "During hiring, someone shares a download for your skills test. What should happen first?",
    ["Confirm its origin independently", "Check the project’s popularity", "Look at the file names"], 0,
    "A familiar project name or a high rating cannot confirm who sent the task."],
  "infected-device": [
    "After you open an attachment, your mouse moves by itself. What might be happening?",
    ["A download is waiting", "The display is updating", "Someone else has control"], 2,
    "Unexpected input can be a sign that another person can operate your computer."],
  "stolen-credentials": [
    "Your teammate posted login details in public. What could go wrong?",
    ["Someone impersonates them", "Their session expires early", "New users lose permissions"], 0,
    "A person with those details may be able to sign in as the account holder."],
  "signing-service-abuse": [
    "An unfamiliar app wants permission to approve payments for you. What is at risk?",
    ["Your contact list", "Your past receipts", "Control over future spending"], 2,
    "Permission to approve payments could let another party move funds."],
  "binance-loss": [
    "You notice money leaving a company wallet. Which record helps show whether it was allowed?",
    ["An account balance", "Internal payment approvals", "The recipient’s public history"], 1,
    "The company’s approval record shows which payments it permitted."],
  "decline-code": [
    "A job test asks you to run software from an unknown sender. What is safest?",
    ["Scan it before starting", "Use a different browser", "Request another format"], 2,
    "An alternative task lets you avoid running software you do not trust."],
  "revoke-credentials": [
    "A former contractor still has working login details. How do you cut off entry?",
    ["Disable their account", "Remove them from group chats", "Change the team’s email address"], 0,
    "Disabling the account withdraws its permission to sign in."],

  "developer-access": [
    "Your team builds wallet screens. Which machine needs protection against unwanted edits?",
    ["The customer support tablet", "The programmer’s workstation", "The finance team’s laptop"], 1,
    "The workstation is used to create the interface that people rely on."],
  "frontend-change": [
    "After an update, your wallet shows different payment details. Where should the team look first?",
    ["Display logic", "Account recovery rules", "Network fees"], 0,
    "The interface code controls which details appear on screen."],
  "misleading-display": [
    "Two views of one payment show different recipients. What should you do?",
    ["Trust the newer view", "Pause and verify independently", "Use the familiar layout"], 1,
    "A convincing screen can still describe the wrong action."],
  "unintended-signature": [
    "You meant to pay one supplier but signed for another. What went wrong?",
    ["The fee changed", "The invoice expired", "Consent covered a different action"], 2,
    "The signed payment differs from the one you wanted to make."],
  "ether-loss": [
    "Your wallet balance fell after sending ETH. Where should you check for its arrival?",
    ["Receiving address", "Original account settings", "Network fee history"], 0,
    "A transfer moves funds toward the destination named in the transaction."],
  "restrict-developer-access": [
    "Everyone at work can use a machine holding wallet projects. What reduces exposure?",
    ["Require longer shared passwords", "Enable automatic screen locking", "Allow only approved users"], 2,
    "Limiting who can sign in reduces the number of people able to make changes."],
  "review-frontend": [
    "A teammate changes how payments appear before signing. What deserves close inspection?",
    ["Build duration", "New display code", "Release notes"], 1,
    "Examining the display code can reveal whether the screen presents the intended details."],

  "lookalike-address": [
    "Two wallet entries share their first and last digits. Where could you spot a difference?",
    ["In the middle", "Beside the token symbol", "Near the transfer time"], 0,
    "Matching ends can hide different characters in between."],
  "zero-transfer": [
    "A wallet shows new activity but no increase in funds. What could explain it?",
    ["An unpaid fee estimate", "A pending price update", "An entry carrying nothing"], 2,
    "A transaction can appear in history even when it sends no ether."],
  "history-entry": [
    "You paid someone last week. Where can you find details of that payment?",
    ["Saved contacts", "Past transactions", "Pending requests"], 1,
    "A wallet keeps records of earlier transactions."],
  "unchecked-copy": [
    "You pasted payment details from recent activity. What should happen before sending?",
    ["Verify every character independently", "Compare the last few digits", "Check the transaction date"], 0,
    "A copied destination can be wrong even when part of it looks familiar."],
  "wbtc-loss": [
    "A friend never got your tokens despite confirmation. Which detail helps trace where they went?",
    ["The network fee", "The confirmation count", "Destination address"], 2,
    "The destination identifies where the tokens were sent."],
  "exclude-zero": [
    "Your wallet suggests recipients from recent activity. Which records should this safety filter hide?",
    ["Older payments", "Entries carrying no value", "Small purchases"], 1,
    "Ignoring empty transfers keeps those entries out of the recipient picker."],
  "compare-destination": [
    "Before paying, you have trusted recipient details. How should you check what’s pasted?",
    ["Match every character", "Read the final six digits", "Verify the opening section"], 0,
    "Checking every character catches differences anywhere in the address."],

  "fake-offer": [
    "An attractive job arrives by email. What should you confirm before replying?",
    ["Whether the salary seems typical", "Whether the logo looks familiar", "Whether the business exists"], 2,
    "An invented company can still use a polished logo and a believable salary."],
  "spyware-entry": [
    "A supposed employer sends an unexpected attachment. What risk deserves attention?",
    ["Delayed delivery", "Hidden software gaining access", "A misleading salary claim"], 1,
    "Software delivered with an offer could let someone into your system."],
  "validator-takeover": [
    "An outsider controls people trusted to authorize payments. What becomes possible?",
    ["False approvals", "Lower processing fees", "Shorter payment delays"], 0,
    "Control over trusted decision makers can let an attacker approve unwanted actions."],
  "dao-signature": [
    "A partner can still approve payments for you after work ends. What might explain this?",
    ["An old receipt", "Earlier delegated rights", "A saved contact"], 1,
    "A previous grant of authority can remain in effect after work ends."],
  "ronin-loss": [
    "A withdrawal has enough approvals, yet nobody intended it. What could explain this?",
    ["Higher network fees", "An outdated balance display", "Attackers controlled trusted signers"], 2,
    "A withdrawal can meet its approval rule even when the signers are compromised."],
  "skip-offer-download": [
    "An unknown recruiter sends a document. How can you avoid receiving its file contents?",
    ["Ask for plain text instead", "Save it without opening", "Use another browser"], 0,
    "A text-only version lets you read the message without taking the attachment."],
  "remove-delegation": [
    "Your partnership ended yesterday. How do you stop someone signing for you?",
    ["Archive past transactions", "Cancel their authority", "Delete their contact card"], 1,
    "Ending delegated authority removes the right to act on your behalf."],
};

export function makeQuestion(slug) {
  const [text, options, index, explain] = questions[slug];
  return { text, options, answer: options[index], explain };
}
