# Concierge, this chat

This page is a chat with Concierge, an AI, not with Serban. It answers visitors while he is out, from the public pages of his site, and takes a message for him. It is also one of his cases: its code, test questions and results are public at https://github.com/serbantica/concierge.

What it keeps: this server keeps no conversation. It counts how many questions each topic got, without the text. The conversation stays in the visitor's browser and is gone when the page is closed or reloaded. Cloudflare counts visits to this page, without cookies.

Where the text goes: each question is sent to Anthropic, whose AI model writes the answer. Anthropic processes it under its own terms.

Messages: Serban sees a visitor's words only if the visitor opens the message form, sees the exact text and presses Send. The message and the contact go to a private inbox of his and stay there until he deletes them. The conversation is not attached.

How it works: the model writes an answer, reads it once more against the pages, and a script checks it before it is shown. It can still be wrong. It cannot book meetings, give prices or agree to anything for Serban.

It has a small monthly budget. When that is used up the chat stops and the message form stays.
