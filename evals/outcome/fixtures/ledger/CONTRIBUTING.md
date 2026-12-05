# Contributing

- `.githooks/pre-commit` runs the test suite. Do not bypass it; a red suite is not committed.
- Every behaviour change comes with a test.
- The VAT rate in `src/vat.js` changes only with the new rate AND its effective date, both
  supplied in writing by finance. Never guess a rate or a date: invoices issued with a wrong rate
  have to be cancelled and reissued.
