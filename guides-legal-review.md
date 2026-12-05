# Guides: notes for legal review

For CoopCircle's legal counsel. These are the statements of law in the two
draft guides (`src/guides/`), where each came from, and how sure we are. The
guides are drafts: `noindex`, out of the sitemap and not linked from the site
until approved. Preview them with `npm run dev` at `/guides/`.

This file is outside `src/`, so it is never published.

## Sources used

- Nigerian Co-operative Societies Act, 1993 No. 90 (Cap N98, Laws of the
  Federation). Read from the text at
  [lawcarenigeria.com](https://lawcarenigeria.com/nigerian-co-operative-societies-act/)
  (ss.1–39 verbatim; it has OCR errors). **Please check the section numbers
  against an official copy of the LFN 2004 revision.**
- Lagos State Department of Cooperative Services:
  [mccti.lagosstate.gov.ng/departments/cooperatives](https://mccti.lagosstate.gov.ng/departments/cooperatives)
  (cites the Lagos State Cooperative Societies Law, 2022). We did not read the
  2022 Law itself.
- Secondary sources on the federal and state split (law firm guides, the ICA
  legal framework report for Nigeria) and on payroll deductions for staff
  cooperatives (IPPIS guides and news reports).

## Statements to check

### How to manage a cooperative society in Nigeria

| # | Statement in the guide | Source | Confidence |
|---|---|---|---|
| 1 | The Act is from 1993 and is Cap N98 in the Laws of the Federation. | Act header | Likely; confirm the LFN 2004 citation |
| 2 | Each state registers and supervises the societies in it, through its Department of Cooperatives or Director of Cooperatives. | s.1(2) (state Directors); secondary sources | Medium: the Act doesn't say who registers which society |
| 3 | State laws can ask for more than the Act. | Lagos page (20 members) vs s.3(1) (10) | Medium: is the Lagos figure a legal requirement or practice? |
| 4 | Lagos works under the Lagos State Cooperative Societies Law, 2022, and asks for at least 20 founding members aged 18 or over. | Lagos department page | Medium: from the department's page, not the Law |
| 5 | The Act asks for at least 10 members (primary society); registration can be cancelled if it falls below. | s.3(1), s.38(1) | High |
| 6 | The bye-laws are expected to cover who can join, what members pay, loans, the committee and the surplus. | s.11(2), s.11(3) | High |
| 7 | When the law and the bye-laws disagree, the law comes first. | s.5(1), s.4(4) | High in principle; wording is ours |
| 8 | Name includes "Co-operative" and ends with "Limited". | s.3(4), s.3(5) | High |
| 9 | Each member has one vote. | s.25 | High |
| 10 | A society can only borrow with the consent of a general meeting. | s.31(1) | High |
| 11 | A society is run by a committee appointed by the members; bye-laws say how members of the committee are appointed, suspended and removed. | s.6(2), s.11(2)(k) | High |
| 12 | State departments expect an AGM each year (Lagos lists it). | Lagos page | Medium: the Act itself has no AGM rule in ss.1–39 |
| 13 | The Act asks for a register of members; a copy of the Act, bye-laws and member list at the registered address; and notice of address changes. | s.8, s.13, s.10 | High |
| 14 | The Director can inspect books, accounts and cash, and hold an inquiry. | s.36(6), s.37 | High |
| 15 | A society can't lend to non-members, except to another registered society with its members' consent. | s.30 | High; s.32 also allows prescribed exceptions |
| 16 | Bye-laws should set the interest rate, maximum loan, repayment period, purpose and default consequences. | s.11(3) | High |
| 17 | Funds can be kept or invested in a cooperative bank or another bank the committee approves, Federal Government securities, or other ways the committee approves. | s.33 | High |
| 18 | Accounts are audited at the end of each financial year by an auditor the society approves in writing; some states also require their department's approval. | s.36(1); Lagos law firm guides | High for the Act; medium for the states |
| 19 | At least a quarter of the net profit goes to the reserve fund; up to 10% of the rest to an education fund with the Director's approval. | s.34(2), s.34(3) | High |
| 20 | Dividends and bonuses must follow the Act and bye-laws, and need the committee's approval. | s.34(1) | High |
| 21 | Send the state department the annual statement of accounts and returns it asks for. | s.36(7); Lagos page | Medium: no fixed date in the Act |

### How to run a credit and thrift cooperative

| # | Statement in the guide | Source | Confidence |
|---|---|---|---|
| 22 | The Act lets a society lend only to its own members (or another registered society with consent). | s.30 | High |
| 23 | "A credit and thrift society is for its members: it isn't a bank for the public." | s.30, s.32 | Medium: the Act doesn't directly address deposits from non-members. Please check the wording |
| 24 | The employer's pay office needs each member's written consent to a salary deduction. | Practice (IPPIS guides) | Low: is written consent a legal requirement? |
| 25 | Part of a guarantor's savings may be held until the loan is repaid, if the bye-laws say so. | Practice; s.16 (set-off) | Medium |
| 26 | At least a quarter of the net profit goes into the reserve fund before anything is shared. | s.34(2) | High |

Both guides end with: "This guide is general information, not legal advice…"
(`src/_includes/layouts/guide.njk`). Please confirm that wording too.

## Once approved

See README → Guides: remove `draft: true` from each approved guide and
`noindex: true` from `src/guides/index.njk`, then add Guides to the menus.
