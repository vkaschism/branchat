import type { ChatMessage, ChatProvider } from "./ChatProvider";

export class MockProvider implements ChatProvider {
  async send(_messages: ChatMessage[]): Promise<string> {
    void _messages;
    await new Promise((resolve) => setTimeout(resolve, 500));

    const testResponses = [
      "Matrix multiplication is a mathematical operation that combines two matrices to produce a new matrix. Each value in the resulting matrix is calculated by taking the dot product of a row from the first matrix and a column from the second. This operation is fundamental in fields such as computer graphics, machine learning, and scientific computing.",

      "TypeScript extends JavaScript by introducing a static type system. Types help developers catch mistakes earlier in the development process and make large codebases easier to maintain. Modern editors can also provide better autocomplete, navigation, and refactoring support when type information is available.",

      "React and Vue are both popular libraries for building user interfaces. React offers a flexible ecosystem and is widely adopted across large organizations, while Vue focuses on simplicity and developer friendliness. The choice between them often depends on team experience, project requirements, and personal preference.",

      "A context window refers to the amount of information a language model can consider at once. This includes instructions, previous messages, and relevant documents. Larger context windows allow models to reason over longer conversations and larger bodies of text without losing important details.",

      "Recursion is a problem-solving technique where a function or process calls itself with a smaller version of the original problem. Each recursive step moves closer to a stopping condition known as the base case. Recursive thinking is especially useful for trees, graphs, and hierarchical structures.",

      "Branching conversations allow users to explore multiple directions from the same point in a discussion. Instead of losing an earlier line of thought, users can create alternate paths and compare different ideas side by side. This can be particularly useful for research, brainstorming, and decision-making.",

      "Artificial intelligence refers to systems that can perform tasks typically associated with human intelligence. These tasks include reasoning, pattern recognition, language understanding, and decision-making. Recent advances in machine learning have significantly expanded the capabilities of AI systems.",

      "Climate change describes long-term shifts in global temperatures and weather patterns. While natural factors can influence climate, scientific evidence indicates that human activities have become a major driver of recent warming trends. The effects can be observed through rising temperatures, changing ecosystems, and more frequent extreme weather events.",

      "Good communication involves more than simply exchanging information. It requires active listening, clear expression of ideas, and an understanding of the audience's perspective. Effective communication helps reduce misunderstandings and strengthens collaboration within teams and communities.",

      "The scientific method is a structured approach to investigating questions about the natural world. Researchers begin with observations, develop hypotheses, conduct experiments, analyze results, and refine their conclusions based on evidence. This process encourages critical thinking and reproducibility.",

      "Habits form through repeated behaviors that become increasingly automatic over time. When an action consistently produces a rewarding outcome, the brain strengthens the connection between the situation and the behavior. As a result, habits often require less conscious effort than newly learned actions.",

      "Economic inflation refers to a sustained increase in the general level of prices within an economy. As prices rise, the purchasing power of money decreases. Inflation can result from a variety of factors, including increased demand, supply constraints, and changes in monetary policy.",
    ];

    return testResponses[Math.floor(Math.random() * testResponses.length)];
  }
}
