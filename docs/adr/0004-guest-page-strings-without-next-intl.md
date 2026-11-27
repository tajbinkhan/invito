# Guest page text uses a typed dictionary, not next-intl

The guest page shows its own text (greeting, RSVP buttons, countdown labels) in the event language, Bengali or English, while the host's screens stay English. We keep those phrases in a typed dictionary inside the guest page feature and format numbers and dates with the browser's `Intl` APIs (`bn-BD` gives Bengali digits). We skipped next-intl because the language comes from the event, not the URL or the visitor, and only one page is translated. Revisit this if the host's screens are ever translated.
