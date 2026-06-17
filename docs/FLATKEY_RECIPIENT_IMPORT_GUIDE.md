# Flatkey Recipient Import Guide

BillionMail contact imports can use this CSV shape:

```csv
email,attributes
alex@example.com,"{""first_name"": ""Alex"", ""company"": ""Example AI""}"
```

For the Flatkey campaign, keep at least:

```text
email
first_name
```

If the source file is an `.xlsx`, export it to CSV before importing. Map columns
like this:

```text
Email -> email
First Name / Name -> attributes.first_name
Company -> attributes.company
```

The email template uses:

```text
{{first_name}}
```

Before sending, confirm that every imported contact has a non-empty
`first_name`, or change the greeting to avoid an empty placeholder.

## Example

Use this format when preparing the final CSV:

```csv
email,attributes
joanne@example.com,"{""first_name"": ""Joanne"", ""company"": ""Flatkey""}"
sam@example.com,"{""first_name"": ""Sam"", ""company"": ""AI Builder Co""}"
```

## Import QA

- Open the recipient spreadsheet.
- Remove duplicate email addresses.
- Remove rows without an email address.
- Export as UTF-8 CSV.
- Import into a dedicated contact group for this campaign.
- Confirm the campaign recipient count matches the cleaned CSV row count.
- Send a test email and verify the greeting renders with the recipient name.
