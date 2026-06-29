## BRANCHAT

_this is a branchable chat interface with LLMs._

**INTENT OF CREATION**: Sometimes when a user chats with an LLM, the user wants to get more information about certain things that are part of the conversation. But the user intends to talk about all these things on the _side_ to avoid **context-rot**. So, branches can be created on the side for the user to follow the side track. Once the user is content with the understanding, the user can get back on the _main-track_ and continue the conversation while keeping all the extra discussions on the side.

This is a BYOK thing. User can paste their own API keys in the site. The keys are stored in browser data(indexedDB) locally. These keys are used when querying an LLM. When a user starts a conversation, it is considered as a main branch and the user can create new branches whenever needed. Users can select a branch to move into, in the branch-map.

Currently, it will only support recent openAI models.
