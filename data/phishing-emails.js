/* Identify the Phishing Emails: the inbox (17 December 2026 build, the owner's plan in backlog/phishing-and-password-sims.md).
   Larkspur Freight Co. and everyone in it are made up; every domain ends in .example, which is reserved for examples and can never
   belong to a real company. Every IP address is from the ranges reserved for documentation (192.0.2.x, 198.51.100.x, 203.0.113.x).

   Each email: kind "phish" or "real"; the summary a mail client shows (from, to, subject, date); the full headers, each line a spot;
   the body, each sentence a spot. A spot is [category, why]:
     "sign" a warning sign the student must find (why: what makes it one)
     "ok"   a fair thing to flag, not required (why: what it does and doesn't show)
     "no"   not a warning sign (why: why not) - flagging it turns it red and it stays red
   Header lines that repeat the summary (From, To, Subject, Date) share its spot unless the email gives them their own.
   options: six next steps, exactly one right, each with its why. Checked by verify/phishdata.mjs. */
(function () {
  var JORDAN = "Jordan Avery <jordan.avery@larkspurfreight.example>";
  var ALLSTAFF = "All Staff <all-staff@larkspurfreight.example>";
  var MX = "by mx1.larkspurfreight.example";

  /* the authentication results of a message genuinely sent by Larkspur from its own servers */
  function ours(user, server, ip, xip, hdrDate, msgid) {
    return {
      headers: [
        ["returnPath", "Return-Path", "<" + user + "@larkspurfreight.example>"],
        ["received", "Received", "from " + server + ".larkspurfreight.example (" + ip + ") " + MX + "; " + hdrDate],
        ["xip", "X-Originating-IP", "[" + xip + "]"],
        ["spf", "Authentication-Results", "spf=pass (sender IP " + ip + " is allowed for larkspurfreight.example) smtp.mailfrom=larkspurfreight.example;"],
        ["dkim", "", "dkim=pass (signature verified) header.d=larkspurfreight.example;"],
        ["dmarc", "", "dmarc=pass action=none header.from=larkspurfreight.example"],
        ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", hdrDate],
        ["messageId", "Message-ID", "<" + msgid + "@larkspurfreight.example>"]
      ],
      spots: {
        returnPath: ["no", "Bounces go back to the same Larkspur address that sent it: normal for our own mail."],
        received: ["no", server + ".larkspurfreight.example (" + ip + ") is one of our own outgoing mail servers, as the brief says."],
        xip: ["no", xip + " is inside Larkspur's network (198.51.100.0/24, which includes the VPN), so this was sent from the office or the VPN."],
        spf: ["no", "SPF passes for larkspurfreight.example, sent from our own server: this domain allows that server to send its mail."],
        dkim: ["no", "Signed with Larkspur's own DKIM key (header.d=larkspurfreight.example): only our mail system can make that signature."],
        dmarc: ["no", "DMARC passes for larkspurfreight.example, the same domain as the From address: the message is authenticated as ours."]
      }
    };
  }

  window.PHISH_EMAILS = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: "quickmail-favor", kind: "phish", when: "2026-12-09T09:42", shown: "Wed 9 Dec, 9:42 AM",
    fromName: "Diane Okafor", fromAddr: "diane.okafor.ceo@quickmail.example", to: JORDAN, subject: "Are you at your desk?",
    headers: [
      ["returnPath", "Return-Path", "<diane.okafor.ceo@quickmail.example>"],
      ["received", "Received", "from smtp-out.quickmail.example (192.0.2.15) " + MX + "; Wed, 9 Dec 2026 09:42:07 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 192.0.2.15 is allowed for quickmail.example) smtp.mailfrom=quickmail.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=quickmail.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=quickmail.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Wed, 9 Dec 2026 09:42:05 -0700"],
      ["messageId", "Message-ID", "<CAF9x2mQ7@mail.quickmail.example>"]
    ],
    spots: {
      from: ["sign", "The name says Diane Okafor, but the address is a free webmail account at quickmail.example. Larkspur's executives write from @larkspurfreight.example."],
      returnPath: ["no", "It matches the From address, so it adds nothing new: the warning sign is the From address itself."],
      received: ["ok", "Fair: it came from quickmail.example's server, not ours. The From address already tells you that."],
      spf: ["ok", "Fair: SPF passes, but for quickmail.example. A pass only proves which domain really sent it, not that it's Larkspur."],
      dkim: ["ok", "Fair: a valid signature, but quickmail.example's, not Larkspur's."],
      dmarc: ["ok", "Fair: DMARC passes for quickmail.example. Anyone can open a free account there and use Diane's name."]
    },
    body: [
      [["no", "Jordan,"]],
      [["sign", "Are you at your desk? I need a quick favor.", "A vague “are you available?” opener: scammers check you'll answer before they ask for anything."]],
      [["sign", "I'm in back-to-back meetings in Denver and can't take calls, so email is best.", "A reason you can't call to check. The scammer uses Diane's real trip (the brief) and blocks the one step that would expose them."],
       ["sign", "I need you to pick up some gift cards for a client today.", "The gift card ask. The brief says staff never buy gift cards for executives."],
       ["sign", "Please keep this between us for now; it's a surprise.", "Secrecy: asking you not to tell anyone keeps the request away from people who'd spot it."]],
      [["no", "Thanks,"], ["no", "Diane"]],
      [["no", "Sent from my phone", "Real executives send from phones too; on its own this isn't a sign."]]
    ],
    options: [
      [true, "Don't reply. Report it with the Report Phishing button.", "Right: Report Phishing sends the message and its headers to the security team, who can block it for everyone."],
      [false, "Reply to ask what kind of gift cards and how many.", "Any reply goes to the scammer at quickmail.example and tells them you're ready to act."],
      [false, "Reply asking Diane to prove it's really her.", "The reply goes to whoever owns that quickmail.example account, and they'll happily “prove” it. Check through the directory, never the email."],
      [false, "Forward it to the office group so everyone is warned.", "Forwarding spreads the scam and strips the original headers the security team needs."],
      [false, "Delete it and carry on with your day.", "Deleting protects only you; the security team never hears about it and can't block it for anyone else."],
      [false, "Move it to the Junk folder.", "Junk filters it for your mailbox only; nobody who can block the sender finds out."]
    ],
    lesson: "A free webmail address with an executive's name, an opener to see if you'll answer, a reason not to call, and secrecy: the classic start of a gift card scam."
  },
  /* ---------------------------------------------------------------- 2 */
  (function () {
    var m = ours("priya.raman", "mail-out2", "198.51.100.21", "198.51.100.162", "Wed, 9 Dec 2026 09:15:44 -0700", "7c41e0a2.priya");
    return {
      id: "priya-schedule", kind: "real", when: "2026-12-09T09:15", shown: "Wed 9 Dec, 9:15 AM",
      fromName: "Priya Raman", fromAddr: "priya.raman@larkspurfreight.example", to: JORDAN, subject: "URGENT: Denver loading schedule by 2 PM",
      headers: m.headers,
      spots: Object.assign(m.spots, {
        from: ["no", "Priya's real address, and the authentication results back it up."],
        subject: ["no", "Urgent wording alone doesn't make an email fake. Everything else checks out, and it asks for normal work in a company system."]
      }),
      body: [
        [["no", "Hi Jordan,"]],
        [["no", "The Denver team moved two trucks, so I need the loading schedule updated before 2 PM today.", "A real deadline for real work. Urgency on its own isn't a warning sign."],
         ["no", "It's in the Operations shared folder as Denver-Loading-Week50; please update the Thursday tab there.", "It points you to the company's own shared folder: the normal way this work is done."],
         ["no", "Message me on the company chat if anything's unclear.", "She offers another company channel to check with: the opposite of a scammer's “email only”."]],
        [["no", "Thanks,"], ["no", "Priya"]]
      ],
      options: [
        [true, "Update the schedule in the Operations shared folder before 2 PM.", "Right: it's genuine, and it asks for normal work in the company's own folder."],
        [false, "Report it with Report Phishing because it's marked URGENT.", "Urgency alone isn't a sign. It passes SPF, DKIM and DMARC for our domain from our own server, and it asks for nothing unusual."],
        [false, "Reply asking Priya to email you the schedule as an attachment instead.", "The schedule lives in the shared folder; emailing copies around makes two versions and spreads company data."],
        [false, "Forward it to the security team to check before you start.", "There's nothing to check: it authenticates as ours from our own server and follows normal process."],
        [false, "Wait until Priya calls you to confirm it before doing anything.", "The deadline is real and the email checks out; waiting for a call you don't need makes you miss it."],
        [false, "Download the schedule to your laptop and email the updated copy back to Priya.", "Work stays in the shared folder. Copies by email spread company data and leave the team on an old version."]
      ],
      lesson: "Urgent but genuine: our own domain, our own server, SPF, DKIM and DMARC all pass, and it asks for normal work through a company system."
    };
  })(),
  /* ---------------------------------------------------------------- 3 */
  {
    id: "homoglyph-diane", kind: "phish", when: "2026-12-09T08:57", shown: "Wed 9 Dec, 8:57 AM",
    fromName: "Diane Okafor", fromAddr: "diane.okafor@larkspurfre\u0456ght.example", to: JORDAN, subject: "Quick request before my 10:30",
    headers: [
      ["returnPath", "Return-Path", "<diane.okafor@xn--larkspurfreght-gbm.example>"],
      ["received", "Received", "from mail.xn--larkspurfreght-gbm.example (203.0.113.52) " + MX + "; Wed, 9 Dec 2026 08:57:31 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.52 is allowed for xn--larkspurfreght-gbm.example) smtp.mailfrom=xn--larkspurfreght-gbm.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=xn--larkspurfreght-gbm.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=xn--larkspurfreght-gbm.example"],
      ["fromHdr", "From", "Diane Okafor <diane.okafor@xn--larkspurfreght-gbm.example>"],
      ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Wed, 9 Dec 2026 08:57:29 -0700"],
      ["messageId", "Message-ID", "<a19f2c7e@xn--larkspurfreght-gbm.example>"]
    ],
    spots: {
      from: ["ok", "Fair, though it looks exactly like ours. One letter is from another alphabet; the full headers spell it out."],
      fromHdr: ["sign", "In the headers the domain is xn--larkspurfreght-gbm.example: a look-alike written with a letter from another alphabet. It isn't larkspurfreight.example."],
      returnPath: ["ok", "Fair: the bounce address is on the xn-- look-alike domain, not ours."],
      received: ["ok", "Fair: it came from the look-alike domain's server at 203.0.113.52, not from mail-out1 or mail-out2."],
      spf: ["ok", "Fair: SPF passes, but for the xn-- look-alike domain. A pass only proves which domain really sent it."],
      dkim: ["ok", "Fair: the signature is the look-alike domain's, not Larkspur's."],
      dmarc: ["sign", "DMARC passes for header.from=xn--larkspurfreght-gbm.example: the domain it authenticated isn't larkspurfreight.example."]
    },
    body: [
      [["no", "Jordan,"]],
      [["sign", "I'm walking into a meeting at 10:30, so I need this done first.", "A tight deadline so you act before you think or check."],
       ["sign", "Can you get six $250 gift cards this morning?", "The gift card ask. Staff never buy gift cards for executives (the brief)."],
       ["sign", "I'll explain later; just send me the codes by email.", "Card codes by email: once a scammer has the codes, the money is gone and can't be traced."]],
      [["no", "Thank you,"], ["no", "Diane Okafor, Chief Executive Officer"]]
    ],
    options: [
      [true, "Report it with the Report Phishing button and send nothing.", "Right: the security team gets the message with its headers, and the scammer gets nothing."],
      [false, "It passes SPF, DKIM and DMARC, so buy the cards.", "It passes for the xn-- look-alike domain, not for larkspurfreight.example. Passing only proves who really sent it."],
      [false, "Reply and ask Diane which store to buy the cards from.", "The reply goes to the look-alike domain, straight to the scammer."],
      [false, "Buy one card first to see whether Diane really wanted them.", "Any card you buy and send is money lost; there's no safe amount to test with."],
      [false, "Forward it to Elena, Diane's assistant, to handle.", "Forwarding passes the scam to someone else and still doesn't tell security. Report it; if you want to check, call Elena on her directory number."],
      [false, "Delete it, since Diane is about to go into a meeting anyway.", "Deleting protects only you; others may get the same email, and security never hears about it."]
    ],
    lesson: "The address on screen looked perfect. Only the headers showed the xn-- look-alike domain, a letter from another alphabet, which is why you check them."
  },
  /* ---------------------------------------------------------------- 4 */
  {
    id: "marcus-takeover", kind: "phish", when: "2026-12-09T02:14", shown: "Wed 9 Dec, 2:14 AM",
    fromName: "Marcus Bell", fromAddr: "marcus.bell@larkspurfreight.example", to: JORDAN, subject: "Need a favor today",
    headers: [
      ["returnPath", "Return-Path", "<marcus.bell@larkspurfreight.example>"],
      ["received", "Received", "from mail-out1.larkspurfreight.example (198.51.100.20) " + MX + "; Wed, 9 Dec 2026 02:14:52 -0700"],
      ["xip", "X-Originating-IP", "[203.0.113.140]"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 198.51.100.20 is allowed for larkspurfreight.example) smtp.mailfrom=larkspurfreight.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspurfreight.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspurfreight.example"],
      ["from", "From", null],
      ["replyTo", "Reply-To", "<marcus.bell.cfo@quickmail.example>"],
      ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Wed, 9 Dec 2026 02:14:50 -0700"],
      ["messageId", "Message-ID", "<0b7e44d1.marcus@larkspurfreight.example>"]
    ],
    spots: {
      from: ["no", "This really is Marcus's address, and it passes every check. That's why the rest of the email matters."],
      date: ["ok", "Fair: 2:14 in the morning is an odd time for the CFO to want gift cards, and it's when an intruder works unnoticed."],
      returnPath: ["no", "Bounces go to Marcus's real address: it really was sent from his mailbox."],
      received: ["no", "It really did leave through mail-out1, our own server. That's why it passes: someone was inside Marcus's mailbox."],
      xip: ["sign", "203.0.113.140 is outside Larkspur's network (198.51.100.0/24 in the brief): someone signed in to Marcus's mailbox from outside."],
      spf: ["no", "SPF passes because it really came through our server. Passing proves where it was sent from, not who was typing."],
      dkim: ["no", "Our own signature, because it was sent from Marcus's real mailbox. The account is real; the person using it may not be."],
      dmarc: ["no", "DMARC passes for our domain, because the mailbox is genuine. A taken-over account passes every check."],
      replyTo: ["sign", "Replies would go to a free webmail address, not to Marcus. Whoever wrote this wants your answer somewhere Marcus can't see it."]
    },
    body: [
      [["no", "Hi Jordan,"]],
      [["sign", "I need 15 gift cards at $200 each for the auditors' thank-you packs.", "The gift card ask, outside the Purchasing portal the brief says every purchase goes through."],
       ["sign", "Use your own card and I'll approve the reimbursement myself.", "Skipping the normal approval process: the person asking would also approve the payment."],
       ["sign", "I'm in board prep all day, so don't call; just reply here with photos of the card codes.", "No calls, and codes by email: it blocks you from checking and gets the money out fast."]],
      [["no", "Thanks,"], ["no", "Marcus"]]
    ],
    hint2: ["Every authentication check passes, so look elsewhere: where would a reply go, and where was it sent from?",
            "A real account can be taken over. Look for replies routed outside Larkspur, and a sign-in from outside the network range in the brief."],
    options: [
      [true, "Report it with Report Phishing and tell the security team Marcus's mailbox may be taken over; don't reply.", "Right: security can lock the account and check who else got the email. Replying would reach the intruder."],
      [false, "It passes SPF, DKIM and DMARC, so buy the cards.", "It passes because it came from Marcus's real mailbox. The account is real; the person using it isn't Marcus."],
      [false, "Reply to Marcus to check it's really him.", "The reply goes to the Reply-To at quickmail.example, straight to the intruder."],
      [false, "Forward it to Marcus's own address and ask if he sent it.", "If someone is inside his mailbox, they'll read it first, and security still doesn't know. Report it so they can lock the account."],
      [false, "Delete it; Marcus will call you if it's real.", "Security never learns that his account is in someone else's hands, and the intruder keeps going."],
      [false, "Mark it as Junk and block marcus.bell@larkspurfreight.example.", "You'd block the real CFO's address for yourself, and nobody who can lock the account finds out."]
    ],
    lesson: "Every check passed because it came from Marcus's real mailbox. The Reply-To outside Larkspur, the sign-in from outside our network and the request itself showed someone else was using it."
  },
  /* ---------------------------------------------------------------- 5 */
  {
    id: "hr-peoplehub", kind: "real", when: "2026-12-08T16:05", shown: "Tue 8 Dec, 4:05 PM",
    fromName: "Thomas Greer", fromAddr: "thomas.greer@larkspurfreight.example", to: JORDAN, subject: "Your holiday gift card is ready in the Benefits portal",
    headers: [
      ["returnPath", "Return-Path", "<bounce-8841@mail.peoplehub.example>"],
      ["received", "Received", "from out-07.mail.peoplehub.example (192.0.2.77) " + MX + "; Tue, 8 Dec 2026 16:05:12 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 192.0.2.77 is allowed for mail.peoplehub.example) smtp.mailfrom=mail.peoplehub.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspurfreight.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspurfreight.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Tue, 8 Dec 2026 16:05:10 -0700"],
      ["messageId", "Message-ID", "<ph.20261208.88412@mail.peoplehub.example>"]
    ],
    spots: {
      from: ["no", "Thomas's real address, and DMARC passes for our domain."],
      subject: ["no", "Mentioning a gift card isn't the scam. Asking you to buy one, or to send codes, is; this does neither."],
      returnPath: ["no", "PeopleHub, our HR platform, sends HR mail for Larkspur and handles the bounces. The brief says so."],
      received: ["no", "PeopleHub's server delivers HR mail for us, as the brief says."],
      spf: ["no", "SPF passes for PeopleHub's own sending domain: normal for a service that sends on our behalf."],
      dkim: ["no", "Signed with Larkspur's own DKIM key (header.d=larkspurfreight.example), which our HR platform uses for us: strong evidence it's genuine."],
      dmarc: ["no", "DMARC passes for larkspurfreight.example because the DKIM signature matches the From domain."],
      messageId: ["no", "PeopleHub labels the messages it sends for us; that's expected for HR mail."]
    },
    body: [
      [["no", "Hi Jordan,"]],
      [["no", "Thank you for a great year at Larkspur."],
       ["no", "Your $50 holiday gift card is waiting for you in the Benefits portal at benefits.larkspurfreight.example.", "It points to our own Benefits portal, where the brief says HR hands out holiday gift cards."],
       ["no", "Sign in the way you usually do to see it.", "It sends you to the portal you already use; it doesn't ask for your password in the email or by reply."]],
      [["no", "As always, HR will never ask you to buy gift cards or to email card codes to anyone.", "That's the company's real rule, the same one the brief gives you."]],
      [["no", "Happy holidays,"], ["no", "Thomas Greer, VP of Human Resources"]]
    ],
    options: [
      [true, "Open the Benefits portal the way you normally do and collect your card.", "Right: it's genuine, and going to the portal yourself is always the safe way in."],
      [false, "Report it with Report Phishing because it mentions gift cards.", "Mentioning a gift card isn't the scam; asking you to buy one or send codes is. This does neither, and DMARC passes for our domain."],
      [false, "Reply to Thomas with your login so he can add the card for you.", "Nobody needs your password, and Thomas didn't ask for it."],
      [false, "Forward it to the security team because the Return-Path isn't ours.", "The brief says PeopleHub sends HR mail for us; our DKIM signature and DMARC pass show it's genuine."],
      [false, "Delete it, since gift card emails are the scam this week.", "It's a real benefit through the company's own portal; deleting it just loses your card."],
      [false, "Reply all to warn everyone it's a scam.", "It isn't a scam, and a reply-all false alarm teaches staff to ignore real warnings."]
    ],
    lesson: "Genuine, though it mentions a gift card and its Return-Path isn't ours: PeopleHub sends HR mail for us, signs it with our DKIM key, and DMARC passes for larkspurfreight.example."
  },
  /* ---------------------------------------------------------------- 6 */
  {
    id: "typosquat-diane", kind: "phish", when: "2026-12-08T15:31", shown: "Tue 8 Dec, 3:31 PM",
    fromName: "Diane Okafor", fromAddr: "diane.okafor@larkspurfrieght.example", to: JORDAN, subject: "Team surprise - keep this between us",
    headers: [
      ["returnPath", "Return-Path", "<diane.okafor@larkspurfrieght.example>"],
      ["received", "Received", "from mail.larkspurfrieght.example (203.0.113.24) " + MX + "; Tue, 8 Dec 2026 15:31:18 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.24 is allowed for larkspurfrieght.example) smtp.mailfrom=larkspurfrieght.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspurfrieght.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspurfrieght.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Tue, 8 Dec 2026 15:31:16 -0700"],
      ["messageId", "Message-ID", "<5e2d91aa@larkspurfrieght.example>"]
    ],
    spots: {
      from: ["sign", "larkspurfrieght.example swaps the e and the i: a look-alike domain (typosquatting). Ours is larkspurfreight.example."],
      subject: ["ok", "Fair: “keep this between us” in the subject is secrecy, a warning sign repeated in the body."],
      returnPath: ["ok", "Fair: the bounce address is on the look-alike domain too."],
      received: ["ok", "Fair: it came from the look-alike domain's server, not mail-out1 or mail-out2."],
      spf: ["ok", "Fair: SPF passes, but for larkspurfrieght.example, the look-alike. A pass only proves who really sent it."],
      dkim: ["ok", "Fair: the signature belongs to the look-alike domain."],
      dmarc: ["ok", "Fair: DMARC passes for the look-alike domain, not for ours."]
    },
    body: [
      [["no", "Jordan,"]],
      [["no", "I want to surprise the warehouse team for hitting their targets.", "A friendly reason that sounds plausible; on its own it isn't the warning sign."],
       ["sign", "Please buy ten $100 gift cards on your way back from lunch.", "The gift card ask, outside the Purchasing portal."],
       ["sign", "Scratch off the backs and email me clear photos of the codes within the hour.", "Card codes by email, and a deadline so you don't stop to check."],
       ["sign", "Don't mention this to anyone; it'll spoil the surprise.", "Secrecy dressed up as a surprise keeps the request away from people who'd spot it."]],
      [["no", "Diane"]]
    ],
    hint2: ["Read the sender's address one letter at a time and compare it with our domain in the brief.",
            "Scammers register domains a letter or two off from the real one (typosquatting). Every real colleague's address ends exactly @larkspurfreight.example."],
    options: [
      [true, "Report it with Report Phishing; don't buy the cards or reply.", "Right: security can block the look-alike domain for everyone."],
      [false, "It passes SPF, DKIM and DMARC, so it's safe to buy the cards.", "It passes for larkspurfrieght.example, the look-alike, not for our domain."],
      [false, "Reply to ask whether ten cards is enough.", "Your reply goes to the look-alike domain, straight to the scammer."],
      [false, "Buy the cards but keep the receipts in case it's fake.", "Receipts don't bring the money back. Once the codes are sent, it's gone."],
      [false, "Tell the warehouse supervisor so the surprise isn't spoiled.", "It isn't a real surprise; telling a coworker doesn't stop the scam or reach security."],
      [false, "Delete it and block that one sender.", "Blocking protects only your mailbox; the same domain can write to everyone else."]
    ],
    lesson: "A look-alike domain with two letters swapped, a gift card ask, codes by photo, a deadline and secrecy."
  },
  /* ---------------------------------------------------------------- 7 */
  {
    id: "hr-lookalike", kind: "phish", when: "2026-12-08T13:48", shown: "Tue 8 Dec, 1:48 PM",
    fromName: "Thomas Greer", fromAddr: "thomas.greer@larkspur-hr.example", to: JORDAN, subject: "Holiday appreciation: buy cards today, get reimbursed",
    headers: [
      ["returnPath", "Return-Path", "<thomas.greer@larkspur-hr.example>"],
      ["received", "Received", "from mail.larkspur-hr.example (203.0.113.61) " + MX + "; Tue, 8 Dec 2026 13:48:40 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.61 is allowed for larkspur-hr.example) smtp.mailfrom=larkspur-hr.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspur-hr.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspur-hr.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Tue, 8 Dec 2026 13:48:38 -0700"],
      ["messageId", "Message-ID", "<hr-2208.31@larkspur-hr.example>"]
    ],
    spots: {
      from: ["sign", "larkspur-hr.example isn't our domain. Real HR mail comes from @larkspurfreight.example (sent through PeopleHub, the brief says)."],
      subject: ["ok", "Fair: buying cards with your own money for reimbursement is the scam, spelled out in the subject."],
      returnPath: ["ok", "Fair: the bounce address is on the same outside domain."],
      received: ["ok", "Fair: it came from larkspur-hr.example's server, not ours or PeopleHub's."],
      spf: ["ok", "Fair: SPF passes, but for larkspur-hr.example, which isn't us."],
      dkim: ["ok", "Fair: signed by larkspur-hr.example, not by Larkspur's own key."],
      dmarc: ["ok", "Fair: DMARC passes for larkspur-hr.example, not larkspurfreight.example."]
    },
    body: [
      [["no", "Hi Jordan,"]],
      [["no", "Each department is putting together holiday appreciation gifts for its team.", "A plausible reason; on its own it isn't the warning sign."],
       ["sign", "Please buy five $100 gift cards for your team today and keep the receipts.", "Staff never buy gift cards (the brief); HR gives holiday cards through the Benefits portal."],
       ["sign", "Submit the card numbers and receipts at https://larkspur-hr.example/reimburse by 3 PM and we'll add the money to your next paycheck.", "The link goes to larkspur-hr.example, not a Larkspur system, and it asks for the card numbers."],
       ["sign", "After 3 PM the reimbursement window closes.", "A deadline so you act before you check."]],
      [["no", "Thank you,"], ["no", "Thomas Greer, VP of Human Resources"]]
    ],
    hint2: ["Compare the sender's domain, and the link's domain, with the brief.",
            "The brief says how HR really hands out holiday gift cards. A request that contradicts company policy is a warning sign however official it sounds."],
    options: [
      [true, "Report it with Report Phishing; don't open the link or buy anything.", "Right: the link is the scammer's site, and security can block the domain for everyone."],
      [false, "Open the link first to see whether the site looks real.", "The site is the scammer's; opening it can steal what you type or install malware."],
      [false, "It passes SPF, DKIM and DMARC, so buy the cards.", "It passes for larkspur-hr.example, which isn't us."],
      [false, "Buy the cards and keep the receipts for reimbursement.", "The receipts won't get your money back: the codes are what the scammer wants."],
      [false, "Reply to Thomas asking for more time.", "The reply goes to larkspur-hr.example, the scammer."],
      [false, "Forward it to your team so they don't miss the deadline.", "You'd spread the scam to your whole team."]
    ],
    lesson: "An outside domain posing as HR, a link that isn't a Larkspur site, staff asked to buy cards (which policy forbids) and a deadline."
  },
  /* ---------------------------------------------------------------- 8 */
  (function () {
    var m = ours("elena.ruiz", "mail-out1", "198.51.100.20", "198.51.100.37", "Mon, 7 Dec 2026 16:30:02 -0700", "2f8b1c09.elena");
    return {
      id: "elena-schedule", kind: "real", when: "2026-12-07T16:30", shown: "Mon 7 Dec, 4:30 PM",
      fromName: "Elena Ruiz", fromAddr: "elena.ruiz@larkspurfreight.example", to: ALLSTAFF, subject: "Diane's schedule this week",
      headers: m.headers,
      spots: Object.assign(m.spots, {
        from: ["no", "Elena's real address, and the authentication results back it up."],
        to: ["no", "Sent to the all-staff list: normal for a schedule notice."]
      }),
      body: [
        [["no", "Hi all,"]],
        [["no", "Diane will be at the Denver distribution center Tuesday through Thursday.", "Real news about Diane's trip. Scammers use news like this, but sharing it isn't a scam."],
         ["no", "She'll join Thursday's all-hands by video."],
         ["no", "If anything urgent comes up, call her on her number in the company directory, or call me.", "It tells you to check through the directory: the safe way to verify a request."]],
        [["no", "Thanks,"], ["no", "Elena Ruiz, Executive Assistant to the CEO"]]
      ],
      options: [
        [true, "Note that Diane is away and that the directory is how to reach her; nothing to report.", "Right: it's genuine, and it gives you the safe way to check a request this week."],
        [false, "Report it with Report Phishing, because scammers use travel news.", "Scammers use news like this, but this message is genuine: our domain, our server, every check passes."],
        [false, "Reply all to thank Elena.", "A reply-all to the all-staff list floods everyone's inbox and adds nothing."],
        [false, "Call Elena to confirm she really sent it.", "Nothing here needs checking: it authenticates as ours and asks for nothing. Save calls for requests that break policy."],
        [false, "Forward it to the security team to check.", "It passes every check from our own server; there's nothing for them to find."],
        [false, "Delete it, since it isn't addressed to you personally.", "It carries the verification route you'll need this week."]
      ],
      lesson: "Genuine. It also gives you the safe way to check any request that claims to be from Diane this week: her directory number."
    };
  })(),
  /* ---------------------------------------------------------------- 9 */
  {
    id: "spoof-available", kind: "phish", when: "2026-12-08T11:20", shown: "Tue 8 Dec, 11:20 AM",
    fromName: "Diane Okafor", fromAddr: "diane.okafor@larkspurfreight.example", to: JORDAN, subject: "Are you available?",
    headers: [
      ["returnPath", "Return-Path", "<diane.okafor@larkspurfreight.example>"],
      ["received", "Received", "from vps-77.hostgrid.example (203.0.113.77) " + MX + "; Tue, 8 Dec 2026 11:20:09 -0700"],
      ["spf", "Authentication-Results", "spf=fail (sender IP 203.0.113.77 is not allowed for larkspurfreight.example) smtp.mailfrom=larkspurfreight.example;"],
      ["dkim", "", "dkim=none (message not signed);"],
      ["dmarc", "", "dmarc=fail action=none header.from=larkspurfreight.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Tue, 8 Dec 2026 11:20:07 -0700"],
      ["messageId", "Message-ID", "<20261208182009.4471@vps-77.hostgrid.example>"]
    ],
    spots: {
      from: ["ok", "Fair, though the address is exactly Diane's. Anyone can type any address into From; the authentication results show this one is forged."],
      subject: ["ok", "Fair: “Are you available?” is the classic opener of a gift card scam."],
      returnPath: ["no", "It just copies the forged address; it doesn't prove anything either way."],
      received: ["sign", "Our mail leaves from mail-out1 or mail-out2 (198.51.100.20 and .21). This came from a rented server at 203.0.113.77."],
      spf: ["sign", "SPF fails: 203.0.113.77 isn't allowed to send mail for larkspurfreight.example."],
      dkim: ["sign", "No DKIM signature. Every message Larkspur sends is signed as larkspurfreight.example."],
      dmarc: ["sign", "DMARC fails for our domain. Our policy is still monitoring only (p=none, the brief), so it was delivered anyway."],
      messageId: ["ok", "Fair: the Message-ID was made by vps-77.hostgrid.example, not by our mail system."]
    },
    body: [
      [["sign", "Are you available?", "A vague opener to see whether you'll answer before the real request comes."]],
      [["sign", "I need you to handle something for me quickly and quietly.", "Urgency and secrecy together."],
       ["no", "Reply here as soon as you see this.", "On its own a request for a reply isn't a sign; here it's part of the opener."]],
      [["no", "Diane"]],
      [["no", "Sent from my iPad", "Real executives send from tablets too; on its own this isn't a sign."]]
    ],
    hint2: ["The From address is exactly Diane's. Open the full headers: which server sent it, and what do SPF, DKIM and DMARC say?",
            "Anyone can type any address into From. The authentication results show whether the message really came from a server allowed to send for that domain."],
    options: [
      [true, "Don't reply. Report it with Report Phishing so security sees the failed checks.", "Right: the security team can block it, and use it to move our DMARC policy from monitoring to blocking."],
      [false, "Reply to ask what she needs.", "That's exactly what the opener is for: the gift card request comes next."],
      [false, "The address is Diane's, so it must be real; reply.", "The From line was forged: SPF fails, there's no DKIM, and DMARC fails for our domain."],
      [false, "Forward it to Diane's address to ask if she sent it.", "It reaches the real Diane but not security, and the next forged email will still get through."],
      [false, "Delete it; it doesn't ask for anything yet.", "The opener is the first step; security needs to know before the request arrives in anyone's inbox."],
      [false, "Mark it as Junk.", "Junk helps only your mailbox; nobody who can block it finds out."]
    ],
    lesson: "The From address was exactly Diane's, and only the headers gave it away: a server that isn't ours, SPF fail, no DKIM, DMARC fail. It is the opener; the gift card ask comes in the reply."
  },
  /* ---------------------------------------------------------------- 10 */
  {
    id: "hyphen-replyto", kind: "phish", when: "2026-12-08T10:02", shown: "Tue 8 Dec, 10:02 AM",
    fromName: "Diane Okafor", fromAddr: "d.okafor@larkspur-freight.example", to: JORDAN, subject: "Gift cards for the Denver crew",
    headers: [
      ["returnPath", "Return-Path", "<d.okafor@larkspur-freight.example>"],
      ["received", "Received", "from mx.larkspur-freight.example (203.0.113.39) " + MX + "; Tue, 8 Dec 2026 10:02:55 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.39 is allowed for larkspur-freight.example) smtp.mailfrom=larkspur-freight.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspur-freight.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspur-freight.example"],
      ["from", "From", null],
      ["replyTo", "Reply-To", "<dokafor.ceo@quickmail.example>"],
      ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Tue, 8 Dec 2026 10:02:53 -0700"],
      ["messageId", "Message-ID", "<cc31.77a0@larkspur-freight.example>"]
    ],
    spots: {
      from: ["sign", "larkspur-freight.example has a hyphen; ours doesn't. It's a look-alike domain."],
      replyTo: ["sign", "Replies would go to a free webmail address, not to Diane or Larkspur: your answer is steered to the scammer."],
      subject: ["ok", "Fair: a gift card request in the subject line, from a look-alike domain."],
      returnPath: ["ok", "Fair: the bounce address is on the hyphenated look-alike too."],
      received: ["ok", "Fair: it came from the look-alike domain's server, not ours."],
      spf: ["ok", "Fair: SPF passes, but for larkspur-freight.example, the look-alike."],
      dkim: ["ok", "Fair: signed by the look-alike domain, not by Larkspur."],
      dmarc: ["ok", "Fair: DMARC passes for the look-alike domain, not ours."]
    },
    body: [
      [["no", "Jordan,"]],
      [["no", "The Denver crew has worked through the weekend and I'd like to thank them while I'm here.", "Diane really is in Denver this week (the brief); scammers use real details to sound convincing. On its own, this isn't the warning sign."],
       ["sign", "Pick up eight $100 gift cards and send me the codes by reply.", "The gift card ask, with the codes sent by email."],
       ["sign", "My phone is acting up, so please don't call; email only.", "A reason you can't call to check."]],
      [["no", "Thanks,"], ["no", "Diane"]]
    ],
    hint2: ["Compare the sender's domain with ours, then open the headers to see where a reply would go.",
            "A Reply-To that points somewhere else is a quiet way to steer your answer to the scammer, even when the From address looks close to right."],
    options: [
      [true, "Report it with Report Phishing; don't reply, because replies go to the scammer.", "Right: the Reply-To sends any answer to quickmail.example; reporting lets security block both domains."],
      [false, "Reply to Diane to confirm the amount.", "The reply goes to the Reply-To at quickmail.example, not to Diane."],
      [false, "Call the Denver center to ask whether the crew really worked the weekend.", "That checks the story, not the sender; the scammer used a real detail on purpose."],
      [false, "It passes SPF, DKIM and DMARC, so buy the cards.", "It passes for larkspur-freight.example, a look-alike with a hyphen, not for our domain."],
      [false, "Buy the cards but wait for a phone call before sending the codes.", "Diane never asked; the money spent on the cards is lost either way."],
      [false, "Forward it to the Denver site manager to sort out.", "Forwarding spreads the scam and doesn't reach security."]
    ],
    lesson: "A hyphenated look-alike domain, a Reply-To that steers your answer to free webmail, a gift card ask, and no calls."
  },
  /* ---------------------------------------------------------------- 11 */
  (function () {
    var m = ours("diane.okafor", "mail-out1", "198.51.100.20", "198.51.100.140", "Tue, 8 Dec 2026 09:30:21 -0700", "41aa9d0e.diane");
    return {
      id: "diane-allhands", kind: "real", when: "2026-12-08T09:30", shown: "Tue 8 Dec, 9:30 AM",
      fromName: "Diane Okafor", fromAddr: "diane.okafor@larkspurfreight.example", to: ALLSTAFF, subject: "All-hands moved to Thursday at 10 AM",
      headers: m.headers,
      spots: Object.assign(m.spots, {
        from: ["no", "Diane's real address, and the authentication results back it up."],
        to: ["no", "Sent to the all-staff list: normal for a meeting notice."],
        xip: ["no", "198.51.100.140 is inside Larkspur's network (198.51.100.0/24, which includes the VPN): Diane is on the VPN from Denver."]
      }),
      body: [
        [["no", "Hi everyone,"]],
        [["no", "Because I'm in Denver this week, Thursday's all-hands moves to 10 AM so I can join by video."],
         ["no", "The meeting link and agenda are on the intranet at intranet.larkspurfreight.example/allhands.", "The link is on our own intranet, larkspurfreight.example."]],
        [["no", "See you there,"], ["no", "Diane"]]
      ],
      options: [
        [true, "Put Thursday's 10 AM all-hands in your calendar; nothing to report.", "Right: it's genuine and asks for nothing unusual."],
        [false, "Report it with Report Phishing because it mentions Diane is away.", "It's genuine: our domain, our server, SPF, DKIM and DMARC all pass, and it asks for nothing."],
        [false, "Reply to Diane to confirm she sent it.", "Nothing needs confirming; it authenticates as ours and asks for nothing."],
        [false, "Forward it to the security team to check the link.", "The link is on our own intranet domain; there's nothing to check."],
        [false, "Delete it to be safe this week.", "You'd miss a real meeting change."],
        [false, "Call Diane's directory number to make sure the meeting moved.", "Save the call for a request that breaks policy; this one doesn't ask you to do anything risky."]
      ],
      lesson: "Genuine: Diane's real address, our server, sent over the VPN from Denver, every check passing, and a link to our own intranet."
    };
  })(),
  /* ---------------------------------------------------------------- 12 */
  {
    id: "elena-impersonation", kind: "phish", when: "2026-12-07T15:55", shown: "Mon 7 Dec, 3:55 PM",
    fromName: "Elena Ruiz", fromAddr: "elena.ruiz@larkspurfreight-mail.example", to: JORDAN, subject: "Diane asked me to reach out",
    headers: [
      ["returnPath", "Return-Path", "<elena.ruiz@larkspurfreight-mail.example>"],
      ["received", "Received", "from smtp.larkspurfreight-mail.example (203.0.113.83) " + MX + "; Mon, 7 Dec 2026 15:55:26 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.83 is allowed for larkspurfreight-mail.example) smtp.mailfrom=larkspurfreight-mail.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspurfreight-mail.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspurfreight-mail.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Mon, 7 Dec 2026 15:55:24 -0700"],
      ["messageId", "Message-ID", "<e7d0.4412@larkspurfreight-mail.example>"]
    ],
    spots: {
      from: ["sign", "larkspurfreight-mail.example isn't our domain: someone added “-mail” to make a look-alike."],
      subject: ["ok", "Fair: speaking for an executive is how assistant impersonation starts."],
      returnPath: ["ok", "Fair: the bounce address is on the look-alike too."],
      received: ["ok", "Fair: it came from the look-alike domain's server, not ours."],
      spf: ["ok", "Fair: SPF passes, but for larkspurfreight-mail.example, not us."],
      dkim: ["ok", "Fair: signed by the look-alike domain."],
      dmarc: ["ok", "Fair: DMARC passes for the look-alike domain, not ours."]
    },
    body: [
      [["no", "Hi Jordan,"]],
      [["no", "Diane asked me to handle a few client gifts before she leaves for Denver tomorrow.", "Diane really does leave for Denver tomorrow (the brief); a real detail used to sound convincing. On its own, not the sign."],
       ["sign", "Could you buy twelve $150 gift cards this afternoon?", "The gift card ask, outside the Purchasing portal."],
       ["sign", "Send the codes to me directly rather than to Diane; she wants this handled quietly.", "Codes by email, and secrecy."],
       ["sign", "I'll sort out the purchase order afterwards.", "Buying first and doing the paperwork later breaks the purchasing policy in the brief."]],
      [["no", "Thanks so much,"], ["no", "Elena"]]
    ],
    hint2: ["Check the sender's domain against the brief, then the purchasing rules.",
            "Buying first and doing the paperwork later breaks the purchasing policy, whoever asks. Scammers pose as assistants because assistants speak for executives."],
    options: [
      [true, "Report it with Report Phishing; if you're unsure, call Elena on her directory number.", "Right: security gets the evidence, and the directory number reaches the real Elena."],
      [false, "Reply to Elena asking which clients the gifts are for.", "Your reply goes to the look-alike domain, to the scammer."],
      [false, "It passes SPF, DKIM and DMARC, so buy the cards.", "It passes for larkspurfreight-mail.example, a look-alike, not for our domain."],
      [false, "Buy the cards and raise the purchase order yourself afterwards.", "That's exactly the scam: the money is gone as soon as you send the codes."],
      [false, "Email Diane to ask whether Elena really sent it.", "Better than replying, but security still doesn't know; report it first."],
      [false, "Delete it, since Diane's assistant handles these things anyway.", "Deleting leaves security in the dark, and others may get the same email."]
    ],
    lesson: "An assistant impersonated from a look-alike domain, gift cards, codes sent to her, secrecy, and paperwork “afterwards”."
  },
  /* ---------------------------------------------------------------- 13 */
  (function () {
    var m = ours("marcus.bell", "mail-out2", "198.51.100.21", "198.51.100.58", "Mon, 7 Dec 2026 14:10:33 -0700", "9da31f7b.marcus");
    return {
      id: "marcus-expenses", kind: "real", when: "2026-12-07T14:10", shown: "Mon 7 Dec, 2:10 PM",
      fromName: "Marcus Bell", fromAddr: "marcus.bell@larkspurfreight.example", to: ALLSTAFF, subject: "Reminder: Q4 expense reports due Friday",
      headers: m.headers,
      spots: Object.assign(m.spots, {
        from: ["no", "Marcus's real address, sent from inside our network, and every check passes."],
        to: ["no", "Sent to the all-staff list: normal for a finance reminder."],
        subject: ["no", "A deadline on its own isn't a warning sign."]
      }),
      body: [
        [["no", "Hi all,"]],
        [["no", "Please submit your Q4 expense reports in the Expense portal by 5 PM Friday.", "It sends you to the company's own Expense portal: the normal process."],
         ["no", "Late reports roll into January and will be paid next quarter.", "A real consequence, calmly stated; not the false pressure a scam uses."],
         ["no", "Don't email receipts to Finance; upload them with each expense in the portal.", "It keeps money matters inside a company system, the opposite of a scam."]],
        [["no", "Thanks,"], ["no", "Marcus Bell, Chief Financial Officer"]]
      ],
      options: [
        [true, "Submit any Q4 expenses in the Expense portal by Friday.", "Right: it's genuine and follows normal process."],
        [false, "Email your receipts to Marcus so they're in on time.", "He asked you to upload them in the portal, not to email them."],
        [false, "Report it with Report Phishing because it sets a deadline.", "A deadline alone isn't a sign; it authenticates as ours and asks for normal work."],
        [false, "Reply to Marcus to confirm he sent it.", "Nothing needs confirming; every check passes from our own network."],
        [false, "Forward it to the security team to check.", "There's nothing to find; it passes every check."],
        [false, "Ignore it until Finance calls you about it.", "You'd miss the deadline for a genuine reminder."]
      ],
      lesson: "Genuine: our domain, our network, every check passing, and it keeps money inside the company's Expense portal."
    };
  })(),
  /* ---------------------------------------------------------------- 14 */
  {
    id: "subdomain-trick", kind: "phish", when: "2026-12-07T13:05", shown: "Mon 7 Dec, 1:05 PM",
    fromName: "Diane Okafor", fromAddr: "diane.okafor@larkspurfreight.example.mail-relay.example", to: JORDAN, subject: "Approved: vendor gift cards",
    headers: [
      ["returnPath", "Return-Path", "<bounces@mail-relay.example>"],
      ["received", "Received", "from relay3.mail-relay.example (203.0.113.90) " + MX + "; Mon, 7 Dec 2026 13:05:47 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.90 is allowed for mail-relay.example) smtp.mailfrom=mail-relay.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=mail-relay.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspurfreight.example.mail-relay.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Mon, 7 Dec 2026 13:05:45 -0700"],
      ["messageId", "Message-ID", "<r3-551029@mail-relay.example>"]
    ],
    spots: {
      from: ["sign", "Read the address to the very end: it belongs to mail-relay.example. “larkspurfreight.example” is just a label someone put in front of their own domain."],
      subject: ["ok", "Fair: “Approved” is meant to make you skip the usual checks."],
      returnPath: ["ok", "Fair: bounces go to mail-relay.example, not to Larkspur."],
      received: ["ok", "Fair: it came from mail-relay.example's server, not ours."],
      spf: ["ok", "Fair: SPF passes, but for mail-relay.example."],
      dkim: ["sign", "The signature is mail-relay.example's (header.d=mail-relay.example), not Larkspur's: the domain that really vouches for it isn't ours."],
      dmarc: ["ok", "Fair: DMARC passes for a subdomain of mail-relay.example, not for larkspurfreight.example."]
    },
    body: [
      [["no", "Jordan,"]],
      [["sign", "I've approved gift cards for our top vendors this year, twenty at $100.", "The gift card ask, presented as already approved."],
       ["sign", "Buy them today with the office card and email me the codes; I'll forward them to the vendors myself.", "Codes by email, and the office card used outside Purchasing."],
       ["sign", "There's no purchase order for this one, so don't route it through Purchasing.", "Told to skip the purchasing policy: a request to break the rules is a warning sign on its own."]],
      [["no", "Diane"]]
    ],
    hint2: ["Read the From address from the @ sign to the very end. Which domain does it really belong to?",
            "A domain is read from the right. anything.mail-relay.example belongs to whoever owns mail-relay.example, whatever words come before it."],
    options: [
      [true, "Report it with Report Phishing; buy nothing on the office card.", "Right: security can block mail-relay.example for everyone."],
      [false, "The address has larkspurfreight.example in it, so buy the cards.", "It's only a label in front of mail-relay.example, someone else's domain."],
      [false, "Route it through Purchasing anyway, then buy the cards.", "Diane never sent it; raising a purchase order doesn't make a scam real."],
      [false, "Reply to ask which vendors should get the cards.", "Your reply goes to mail-relay.example, to the scammer."],
      [false, "Forward it to Purchasing to handle.", "Forwarding spreads it and doesn't reach security."],
      [false, "Delete it, since it says no purchase order is needed.", "Deleting leaves security in the dark; report it."]
    ],
    lesson: "Our domain name appeared in the address, but only as a label in front of mail-relay.example. Read a domain from the right."
  },
  /* ---------------------------------------------------------------- 15 */
  {
    id: "fake-thread", kind: "phish", when: "2026-12-07T11:40", shown: "Mon 7 Dec, 11:40 AM",
    fromName: "Priya Raman", fromAddr: "priya.raman@larkspurfreiqht.example", to: JORDAN, subject: "RE: Client appreciation gifts",
    headers: [
      ["returnPath", "Return-Path", "<priya.raman@larkspurfreiqht.example>"],
      ["received", "Received", "from mail.larkspurfreiqht.example (203.0.113.104) " + MX + "; Mon, 7 Dec 2026 11:40:12 -0700"],
      ["spf", "Authentication-Results", "spf=pass (sender IP 203.0.113.104 is allowed for larkspurfreiqht.example) smtp.mailfrom=larkspurfreiqht.example;"],
      ["dkim", "", "dkim=pass (signature verified) header.d=larkspurfreiqht.example;"],
      ["dmarc", "", "dmarc=pass action=none header.from=larkspurfreiqht.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Mon, 7 Dec 2026 11:40:10 -0700"],
      ["messageId", "Message-ID", "<b02e.6630@larkspurfreiqht.example>"]
    ],
    spots: {
      from: ["sign", "larkspurfreiqht.example has a q where our domain has a g: a look-alike."],
      subject: ["ok", "Fair: “RE:” makes it look like a reply to a conversation you never had."],
      returnPath: ["ok", "Fair: the bounce address is on the look-alike too."],
      received: ["ok", "Fair: it came from the look-alike domain's server."],
      spf: ["ok", "Fair: SPF passes, but for the look-alike domain."],
      dkim: ["ok", "Fair: signed by the look-alike domain."],
      dmarc: ["ok", "Fair: DMARC passes for the look-alike domain, not ours."]
    },
    body: [
      [["no", "Jordan,"]],
      [["sign", "Following up on what we discussed; please go ahead with the gift cards now.", "You discussed nothing: “as we discussed” makes a new request look already agreed."],
       ["sign", "Six $250 cards, and send me the codes by noon so I can get them out today.", "The gift card ask, codes by email, and a deadline."]],
      [["no", "Thanks,"], ["no", "Priya"]],
      [["no", "----- Original message -----", "The divider itself is normal in a reply; what matters is what sits under it."]],
      [["no", "From: Jordan Avery"], ["no", "Sent: Friday, 4 December 2026 4:12 PM"],
       ["sign", "Sounds good, just let me know the amounts.", "You never wrote this. The “earlier reply” is fake, made to look as if you'd already agreed."]]
    ],
    hint2: ["Look at the sender's address letter by letter, then at the “earlier message” quoted at the bottom.",
            "Scammers fake a reply thread (RE:) so a request looks already agreed. If you don't remember writing the quoted reply, you didn't."],
    options: [
      [true, "Report it with Report Phishing; you never agreed to anything.", "Right: the thread is fake, and security can block the look-alike domain."],
      [false, "Reply to remind Priya you only agreed to hear the amounts.", "There was no earlier conversation, and your reply goes to the scammer."],
      [false, "Check your Sent folder, then buy the cards if you find the reply.", "You won't find it, and even a real thread wouldn't make buying cards for codes by email allowed."],
      [false, "It passes SPF, DKIM and DMARC, so buy the cards.", "It passes for larkspurfreiqht.example, the look-alike, not for our domain."],
      [false, "Forward the thread to Priya's real address to sort out.", "That reaches Priya but not security; report it first."],
      [false, "Delete the whole thread.", "Deleting leaves security in the dark."]
    ],
    lesson: "A look-alike domain with a q for a g, a fake “earlier reply” from you, and a gift card ask with a deadline."
  },
  /* ---------------------------------------------------------------- 16 */
  (function () {
    var m = ours("security", "mail-out1", "198.51.100.20", "198.51.100.12", "Mon, 7 Dec 2026 09:00:04 -0700", "sec-awareness-1207");
    return {
      id: "security-reminder", kind: "real", when: "2026-12-07T09:00", shown: "Mon 7 Dec, 9:00 AM",
      fromName: "Larkspur Security Team", fromAddr: "security@larkspurfreight.example", to: ALLSTAFF, subject: "Gift card scams are up this season: how to report them",
      headers: m.headers,
      spots: Object.assign(m.spots, {
        from: ["no", "The security team's real address, and every check passes."],
        to: ["no", "Sent to the all-staff list: normal for an awareness notice."],
        subject: ["no", "A warning about scams isn't a scam: it authenticates as ours and asks for nothing risky."]
      }),
      body: [
        [["no", "Hi everyone,"]],
        [["no", "Scammers are sending fake messages from our executives asking staff to buy gift cards."],
         ["no", "No Larkspur executive will ever ask you to buy gift cards or send card codes by email.", "The company's real rule, the same as the brief's purchasing policy."],
         ["no", "If you get one, don't reply: use the Report Phishing button in your mail toolbar."]],
        [["no", "We will never ask for your password.", "A genuine team says this; a phishing email asks for it."]],
        [["no", "Stay safe,"], ["no", "The Security Team"]]
      ],
      options: [
        [true, "Keep using the Report Phishing button, as it says; nothing to report here.", "Right: it's genuine, and it's the advice you're following in this inbox."],
        [false, "Report this message as phishing because it talks about scams.", "It's from our security team, from our own server, and every check passes."],
        [false, "Reply all to thank the security team.", "A reply-all to the all-staff list floods everyone's inbox."],
        [false, "Reply with your password so they can check your account.", "Nobody asked, and it says they'll never ask: never send a password by email."],
        [false, "Forward it to your personal email to read later.", "Company mail stays in company accounts; there's no need to copy it out."],
        [false, "Delete it; it doesn't ask you to do anything.", "It tells you exactly how to handle the scams in this inbox."]
      ],
      lesson: "Genuine, and the rule you're using: no executive asks for gift cards, and suspicious mail goes to Report Phishing."
    };
  })(),
  /* ---------------------------------------------------------------- 17 */
  {
    id: "before-boarding", kind: "phish", when: "2026-12-07T07:12", shown: "Mon 7 Dec, 7:12 AM",
    fromName: "Diane Okafor - CEO", fromAddr: "ceo.larkspurfreight@mailbox-pro.example", to: JORDAN, subject: "Before I board",
    headers: [
      ["returnPath", "Return-Path", "<ceo.larkspurfreight@mailbox-pro.example>"],
      ["received", "Received", "from smtp.mailbox-pro.example (192.0.2.201) " + MX + "; Mon, 7 Dec 2026 07:12:36 -0700"],
      ["spf", "Authentication-Results", "spf=softfail (sender IP 192.0.2.201 is not listed for mailbox-pro.example) smtp.mailfrom=mailbox-pro.example;"],
      ["dkim", "", "dkim=none (message not signed);"],
      ["dmarc", "", "dmarc=none (no DMARC record for mailbox-pro.example) header.from=mailbox-pro.example"],
      ["from", "From", null], ["to", "To", null], ["subject", "Subject", null], ["date", "Date", "Mon, 7 Dec 2026 07:12:34 -0700"],
      ["messageId", "Message-ID", "<m.71260.12@mailbox-pro.example>"]
    ],
    spots: {
      from: ["sign", "“Diane Okafor - CEO” at mailbox-pro.example: a webmail address with “larkspurfreight” in the name, not our domain."],
      returnPath: ["ok", "Fair: bounces go to the same outside address."],
      received: ["ok", "Fair: it came from mailbox-pro.example's server, not ours."],
      spf: ["sign", "SPF softfail: even mailbox-pro.example doesn't list the server that sent this."],
      dkim: ["sign", "No DKIM signature at all, so nothing vouches for the message."],
      dmarc: ["ok", "Fair: there's no DMARC record for mailbox-pro.example, so nothing checks that the From domain is honest."]
    },
    body: [
      [["sign", "Jordan, I'm about to board and I'll be offline for a few hours.", "A reason you can't reach her to check."],
       ["sign", "I need ten $500 gift cards for a client meeting in Denver; it can't wait until I land.", "The gift card ask, with urgency."],
       ["sign", "Scratch off the backs, take a photo of each code and send them all to this address.", "Card codes by photo: the money is gone as soon as they're sent."],
       ["sign", "Don't loop in Purchasing; I'll handle it.", "Told to skip the purchasing policy."]],
      [["no", "Diane"]],
      [["no", "Sent from my mobile", "Real executives send from phones; on its own not a sign."]]
    ],
    hint2: ["Check the address, then the authentication results in the headers.",
            "softfail and none mean nothing vouches for this server or this message. Together with an address that isn't ours, it's not Diane."],
    options: [
      [true, "Report it with Report Phishing; send no codes.", "Right: security can block the address, and the scammer gets nothing."],
      [false, "Buy the cards now, since she can't be reached until she lands.", "That's what the “I'm boarding” line is for: to stop you checking."],
      [false, "Reply to ask which store to buy from.", "Your reply goes to mailbox-pro.example, the scammer."],
      [false, "Text Diane's mobile to check.", "Checking is right, but it doesn't tell security, and the scammer may send the same email to others. Report it."],
      [false, "Loop in Purchasing and let them buy the cards.", "Purchasing would just be buying the scammer's cards for them."],
      [false, "Mark it as Junk.", "Junk helps only your mailbox."]
    ],
    lesson: "An outside webmail address with our name in it, SPF softfail and no DKIM, a gift card ask with codes by photo, and an excuse not to call."
  }
  ];
})();
