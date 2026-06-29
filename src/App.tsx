import { useEffect, useState } from "react";
import type { MessageNode, Conversation, Branch } from "./types";
import { SideBar } from "./components/SideBar";
import { MainChat } from "./components/MainChat";
import {
  getAllConversations,
  getBranchByBranchId,
  getBranchesByConversationId,
  getNodesByConversationId,
} from "./storage";
import { createBranch, getPathToRoot } from "./conversation";
import {
  addBranchToConversation,
  addMessageToConversation,
  startConversation,
} from "./chatService";
import { MockProvider } from "./providers/MockProvider";
import "./styles/App.css";
import { generateTestData } from "./testChat";

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [currentBranches, setCurrentBranches] = useState<Branch[]>([]);
  const [currentBranch, setCurrentBranch] = useState<Branch | null>(null);
  const [currentNodes, setCurrentNodes] = useState<MessageNode[]>([]);

  async function loadInitialConversation() {
    // loads states to set most recent conversation and also sets state for conversation list in sidebar
    const conversations = await getAllConversations();
    const sortedConversations = conversations.sort(
      (a, b) => b.lastUsedAt - a.lastUsedAt,
    );
    setConversations(sortedConversations);
    if (sortedConversations.length === 0) return;
    const recentConversation = sortedConversations[0];
    setCurrentConversation(recentConversation);

    const branches = await getBranchesByConversationId(recentConversation.id);
    setCurrentBranches(branches);

    const currBranch = branches.find(
      (branch) => branch.id === recentConversation.currentBranchId,
    );
    if (!currBranch) return;
    setCurrentBranch(currBranch ?? null);
    const nodes = await getNodesByConversationId(recentConversation.id);
    setCurrentNodes(nodes);
  }

  useEffect(() => {
    // runs only once when the app is started;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInitialConversation();
  }, []);

  async function handleBranchSelection(id: string) {
    // updates current branch of current conversation to this newly selected branch
    // change states of currentBranch, currentConversaion and conversations list wrt currentConversation's change

    const selectedBranch = currentBranches.find((branch) => branch.id === id);
    if (!selectedBranch || !currentConversation) return;

    setCurrentBranch(selectedBranch);
    const currConversation = { ...currentConversation };
    currConversation.currentBranchId = id;
    setCurrentConversation(currConversation);
    updateConversationsList(currConversation);
  }

  async function handleSelectedConversation(id: string) {
    // changes current conversation to this newly selected conversation and then any dependent states to match this;
    // set currentConversation to SelectedConversation, currentBranches to SelectedConversationBranches, currentBranch to currentBranch of selectedConversation, currentNodes to nodes of selectedConversation;

    const selectedConversation = conversations.find(
      (conversation) => conversation.id === id,
    );
    if (!selectedConversation) return;
    setCurrentConversation(selectedConversation);

    const currentSelectedBranches = await getBranchesByConversationId(id);
    if (!currentSelectedBranches) return;
    setCurrentBranches([...currentSelectedBranches]);

    const currentBranchOfSelectedConversation = currentSelectedBranches.find(
      (branch) => branch.id === selectedConversation.currentBranchId,
    );
    setCurrentBranch(currentBranchOfSelectedConversation);

    const currentNodesOfSelectedConversation =
      await getNodesByConversationId(id);
    setCurrentNodes([...currentNodesOfSelectedConversation]);
  }

  async function handleNewBranch() {
    // creates a new branch and saves it to database, changes current conversation's current branch to this newly created branch, appends this newly created branch to current branches, sets current branch to this newly created branch
    // create a new branch for this currentConversation
    // save this new branch in database, update this conversation's currentBranchId in database; indexes are automated;
    // create a new branch object appropriately and append it to currentBranches of currentConversation, set this new branch as currentBranch of this currentConversation

    if (!currentConversation || !currentBranch) return;

    const numberOfCurrentBranches = currentBranches.length;
    const existingCurrentNodeId = currentBranch.currentNodeId; // forkedNodeId of newly created branch
    const newBranch = createBranch(
      currentConversation.id,
      currentBranch.id,
      existingCurrentNodeId,
      numberOfCurrentBranches + 1,
      null,
    );
    const updatedConversation = await addBranchToConversation(
      currentConversation,
      newBranch,
    ); // updating branch & convo in database
    setCurrentConversation(updatedConversation);
    setCurrentBranches((prev) => [...prev, newBranch]);
    updateConversationsList(updatedConversation); // updating conversation's state in App
    setCurrentBranch(newBranch); // updating current branch's state in App
  }

  const currentBranchMessages = !currentBranch
    ? []
    : (() => {
        const currentNodeId = currentBranch.currentNodeId;
        const currentNode = currentNodes.find(
          (node) => node.id === currentNodeId,
        );
        if (!currentNode) return [];
        return getPathToRoot(currentNode, currentNodes);
      })();

  async function handleNewChat() {
    // sets current conversation and current nodes to null and empty respectively waiting for a message input to be sent
    // list of conversations remains same when this button is clicked unless a new chat starts effectively with a messageNode;
    // set currentConversation, currentBranches, currentBranch, currentNodes null/empty;

    setCurrentConversation(null);
    setCurrentBranches([]);
    setCurrentBranch(null);
    setCurrentNodes([]);
  }

  async function handleGenerateTestMessages() {
    // takes currentConversation directly from the App's state and adds random number of user queries and assistant responses to that convo and updates the current conversation with this additional message nodes, updates current branch id of current convo using database's data, updates current nodes of current convo using database's data

    const convo = await generateTestData(currentConversation);
    setCurrentConversation(convo);
    const currBranch = await getBranchByBranchId(convo.currentBranchId);

    setCurrentBranch(currBranch);

    setCurrentNodes(await getNodesByConversationId(convo.id));
    updateConversationsList(convo);
  }

  function updateConversationsList(updatedConversation: Conversation) {
    // in the conversations state, this newly updated conversation gets either appended(if not existing) or updated and returns entire conversation list with this newly updated data
    // check if this 'updatedConversation' object exists already in conversations list. if it already exists, just update with inner changes, if not, append it to the list.

    setConversations((prev) => {
      const conversationExists = prev.some(
        (conversation) => conversation.id === updatedConversation.id,
      );

      const newConversationList = conversationExists
        ? prev.map((conversation) =>
            conversation.id === updatedConversation.id
              ? updatedConversation
              : conversation,
          )
        : [...prev, updatedConversation];

      return newConversationList.sort((a, b) => b.lastUsedAt - a.lastUsedAt);
    });
  }

  function updateBranchesList(updatedBranch: Branch) {
    setCurrentBranches((prev) => {
      const branchExists = prev.some(
        (branch) => branch.id === updatedBranch.id,
      );
      const newBranchList = branchExists
        ? prev.map((branch) =>
            branch.id === updatedBranch.id ? updatedBranch : branch,
          )
        : [...prev, updatedBranch];
      return newBranchList;
    });
  }
  async function handleSendMessageMock(text: string) {
    // if there's no current conversation, start a conversation with this text as first message
    // if there's a current conversation, continue with that
    // all states will be changed once a message is sent

    let conversation = currentConversation;
    let nodes = [...currentNodes];

    if (!conversation) {
      const result = await startConversation(text);
      conversation = result.conversation;
      setCurrentConversation(conversation);
      const currBranch = result.branch;
      setCurrentBranch(currBranch);
      nodes = [...nodes, result.rootNode];
      setCurrentNodes(nodes);

      updateBranchesList(currBranch);
      updateConversationsList(conversation);

      const path = getPathToRoot(result.rootNode, nodes); // just 1 msg atp
      const messages = path.map((node) => ({
        role: node.role,
        content: node.content,
      }));
      const provider = new MockProvider();
      const response = await provider.send(messages);
      const assistantResponse = await addMessageToConversation(
        conversation,
        "assistant",
        response,
      );

      currBranch.currentNodeId = assistantResponse.node.id;

      setCurrentBranch(currBranch);
      updateBranchesList(currBranch);
      setCurrentConversation(conversation); // resultConvo gets updated in the function
      nodes = [...nodes, assistantResponse.node];
      setCurrentNodes(nodes);

      updateConversationsList(conversation);
    } else {
      const userResponse = await addMessageToConversation(
        conversation,
        "user",
        text,
      );
      if (!currentBranch) {
        console.log("no current branch ");
        return;
      }
      const currBranch = { ...currentBranch };
      currBranch.currentNodeId = userResponse.node.id;
      setCurrentBranch(currBranch);
      updateBranchesList(currBranch);
      updateConversationsList(conversation);
      setCurrentConversation({ ...conversation });
      nodes = [...nodes, userResponse.node];
      setCurrentNodes(nodes);

      const path = getPathToRoot(userResponse.node, nodes); // just 1 msg atp
      const messages = path.map((node) => ({
        role: node.role,
        content: node.content,
      }));
      const provider = new MockProvider();
      const response = await provider.send(messages);
      const assistantResponse = await addMessageToConversation(
        conversation,
        "assistant",
        response,
      );
      if (!currentBranch) {
        console.log("no current branch ");
        return;
      }
      // const currBranch = { ...currentBranch };
      currBranch.currentNodeId = assistantResponse.node.id;
      setCurrentBranch(currBranch);

      updateBranchesList(currBranch);
      setCurrentConversation(conversation); // resultConvo gets updated in the function
      nodes = [...nodes, assistantResponse.node];
      setCurrentNodes(nodes);

      updateConversationsList(conversation);
    }
  }

  return (
    <div className="app">
      <SideBar
        conversations={conversations}
        currentConversationId={currentConversation?.id ?? null} // better handling of null possible?
        onSelectConversation={handleSelectedConversation}
        onNewChat={handleNewChat}
      />
      <MainChat
        currentConversation={currentConversation}
        currentBranches={currentBranches}
        currentBranchMessages={currentBranchMessages}
        onSendMessage={handleSendMessageMock}
        onSelectBranch={handleBranchSelection}
        onCreateNewBranch={handleNewBranch}
        onTestDataGeneration={handleGenerateTestMessages}
      />
    </div>
  );
}

export default App;
