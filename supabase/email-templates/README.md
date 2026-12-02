# Auth email templates

Supabase Auth sends three emails for Cabas, and each one carries a 6-digit code
that the person types in the app. There are no links: a code works whichever
device the email is read on.

Paste each file into **Authentication → Emails → Templates** in the Supabase
dashboard, with the subject given below. The body picks its language from the
`locale` the app stores in the account's metadata at sign-up (`fr` or `en`),
and falls back to French.

| Template in the dashboard | File | Subject |
|---|---|---|
| Confirm sign up | `confirmation.html` | `Votre code Cabas · Your Cabas code` |
| Reset password | `recovery.html` | `Nouveau mot de passe Cabas · New Cabas password` |
| Change email address | `email_change.html` | `Changement d'email Cabas · Cabas email change` |

With **Secure email change** on, the change-email template is sent twice, to the
current and to the new address, each with its own code in `{{ .Token }}`.
