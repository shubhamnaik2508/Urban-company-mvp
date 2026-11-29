// PII scrubber shared with the discovery engine (uc-discovery-engine/pipeline/lib/coding.mjs). Runs before any model call.
// Customers are told not to type phone numbers, addresses or booking IDs; this removes them if they do.
/* eslint-disable */
export function scrubPII(t) {
  const rules = [
    ["email", /[^\s@]*@[\w-]+\.[\w.]+/g, "[email]"],
    ["name_signoff", /\b([Rr]egards|[Tt]hanks and [Rr]egards|[Tt]hank [Yy]ou|[Tt]hanks|[Ss]incerely|[Yy]ours [Tt]ruly)\s*,?\s*\n?\s*[A-Z][a-zA-Z.]*(?:\s+[A-Z][a-zA-Z.]*){0,2}\s*$/g, "$1, [name]"],
    ["name_intro", /\b([Mm]y name is|[Tt]his is)\s+(?:(?:[Mm]r|[Mm]rs|[Mm]s|[Dd]r)\.?\s+)?(?!Urban\b)[A-Z][a-z]+(?:\s+(?!Company\b)[A-Z][a-z]+){0,2}\b/g, "$1 [name]"],
    ["name_before_masked", /\b[A-Z][a-z]+(?:\s+[A-Za-z][a-z]+)?\s+\[protected\]/g, "[name] [protected]"],
    // "done by Haseena Begum": two capitalised words after "by", excluding brands/service words
    ["name_after_by", /\b([Bb]y)\s+(?!(?:Urban|Company|Google|Apple|Play|App|Store|The|Customer|Care|Support|Team|Deep|Bathroom|Kitchen|Full|Home|Sofa|Water|Air|Pest|Salon|Insta|Native|Their|Your|My|Our|This|That)\b)[A-Z][a-z]{2,}\s+(?!(?:Company|Clap|Care|Support|Team|Service|Services|App)\b)[A-Z][a-z]{2,}\b/g, "$1 [name]"],
    // professionals named in allegations: "technician Shakeel", "beautician named Priya", "plumber Mr Khan"
    ["name_after_role", /\b((?:[Tt]echnician|[Pp]rofessional|[Pp]artner|[Bb]eautician|[Pp]lumber|[Ee]lectrician|[Cc]arpenter|[Cc]leaner|[Hh]elper|[Mm]echanic|[Ee]xecutive|[Ww]orker|[Tt]herapist|[Mm]aid|[Dd]idi|[Bb]haiya|[Gg]uy|[Ll]ady|[Aa]gent)\s+(?:named\s+|called\s+)?(?:(?:[Mm]r|[Mm]rs|[Mm]s)\.?\s+)?)(?!(?:Urban|Company|UC|The|He|She|I|We|They|It|And|But|Or|So|Was|Were|Is|Are|Did|Does|Do|Has|Had|Have|Came|Come|Arrived|Reached|Visit|Visits|Visited|Available|Unavailable|What|When|Where|Why|How|Who|Which|Not|No|Never|Also|Then|Please|Sir|Madam|Mam|Team|Service|Services|Charges|Booking|Support|Assigned|Very|Good|Bad|Worst|Best|Great|Excellent|Nice|Poor|Rude|Late|Today|Yesterday|After|Before|Again|Only|Just|Even|Said|Told|Asked|Left|Took|Gave|Refused|Behaved|Behaviour|Behavior|Can|Could|Will|Would|Should)\b)[A-Z][a-z]{2,}(?:\s+(?!(?:And|But|Was|Is|Did|Has|Had|Came|The|To|For|With|From|On|In|At)\b)[A-Z][a-z]{1,})?\b/g, "$1[name]"],
    ["phone", /(?:\+?91[\s-]?)?(?<!\d)[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, "[phone]"],
    ["address", /\b(?:address|addr)\s*[:\-][^\n]{0,160}/gi, "[address removed]"],
    ["pin", /(?<!\d)\d{6}(?!\d)/g, "[pin]"],
    ["booking_id", /\b(?:booking|order|request)\s*(?:id|no\.?|number)?\s*[:#]?\s*(?=[A-Z0-9]*\d)[A-Z0-9]{8,}\b/gi, "[booking id]"],
  ];
  let out = String(t); const removed = [];
  for (const [name, re, rep] of rules) { const m = out.match(re); if (m) { removed.push(`${name} ×${m.length}`); out = out.replace(re, rep); } }
  return { text: out, removed };
}
