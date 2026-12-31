## Goal
Build the AI Sidebar, focusing on UI only.

## Implementation
Keep the AI Sidebar as a separate component.
The side should keep the smooth slide out from the right.

# header
title : `AI Workspace`
subtitle : `Collaborate with Ghost AI`
add small bot icon
keep close button on the right

Add 2 clickable tabs that are in a soft pill next to each other in that pill.

1. AI Architect tab
    a. Scrollable Chat area
    b. When empty show bot icon, short description on what the bot can help with along with some starter prompts like, 
        `Design an e-commerece backend`, `Create a chat app architecture`, `Build a CI/CD pipeline`
    c. style the starter prompts with soft pills.
    d. starter prompts appear only when the chat is empty
    e. User messages should be right aligned
    f. assistant messages should be left aligned
    d. User and assistant messages should look differet subtly like a real chatbot
    e. input area should be auto resizing text area, with a apropriate fixed min and mx height
    f. Submit should happen with `Submit button` / pressing Enter and new line with with `Shift+Enter`.

2. Spec tab
    a. Show a `Generate Spec` Button
    b Show a demo spec card for now
    c. include a file/spec icon, title, short snippet and disabled download button.

The selected tab should be highlighted visibly from the non-selected tab

The parent owns the open/close state


## Constraints
Don't change the anything but AI sidebar
Don't invent any colors, match the current theme from our globals file.
Focus only on UI changes
Don't add any Liveblocks or Backend logic yet


## Check when done
AI siderbar with header, and 2 tabs are added
clicking a tab only shows that tab feature, and highlights the selected tab
text area can be resized
The UI of AI sidebar matches with the theme of canvas
Only UI changes were made
`npm run build` passes
