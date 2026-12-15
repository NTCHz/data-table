import type { FC } from "react";

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";

export const Code: FC<{ code: string; language?: string }> = ({
  code,
  language = "tsx",
}) => {
  const lines = useHighlightedCode(code, language);
  return (
    <CodeBlock className="my-4">
      <CodeBlockActions>
        <CodeBlockCopyButton value={code} />
      </CodeBlockActions>
      <CodeBlockContent className="max-h-[32rem]" wrap={language === "bash"}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
};

const RUNNERS = { npm: "npx", pnpm: "pnpx", bun: "bunx" };

export const CommandTabs: FC<{ args: string }> = ({ args }) => (
  <Tabs defaultValue="npm">
    <TabsList variant="line">
      {Object.keys(RUNNERS).map(name => (
        <TabsTrigger key={name} value={name}>
          {name}
        </TabsTrigger>
      ))}
    </TabsList>
    {Object.entries(RUNNERS).map(([name, run]) => (
      <TabsContent key={name} value={name}>
        <Code code={`${run} shadcn@latest ${args}`} language="bash" />
      </TabsContent>
    ))}
  </Tabs>
);
