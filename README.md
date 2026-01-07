# LLM Evaluation Framework

A Next.js web application for evaluating Large Language Model responses using customizable rubrics and Claude as an automated judge.

## Features

- **Multi-provider support**: Evaluate models from OpenAI, Anthropic, and Google
- **CSV-based configuration**: Define use cases and evaluation rubrics via CSV files
- **Automated judging**: Uses Claude to score responses against your rubric criteria
- **Side-by-side comparison**: Compare performance across multiple models simultaneously

## Supported Models

| Provider | Models |
|----------|--------|
| OpenAI | GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo |
| Anthropic | Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku |
| Google | Gemini 1.5 Pro, Gemini 1.5 Flash |

## Getting Started

### Prerequisites

- Node.js 18+
- API keys for the providers you want to evaluate

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file with your API keys:

```env
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
GOOGLE_API_KEY=your_google_key
```

Note: `ANTHROPIC_API_KEY` is required for the judge functionality.

### Running the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### 1. Prepare Your CSV Files

**Use Cases CSV** (`id`, `name`, `prompt`, `expected_behavior`):

```csv
id,name,prompt,expected_behavior
1,Code Generation,"Write a Python function that returns the sum of even numbers","Should produce a working Python function with correct logic"
2,Text Summarization,"Summarize this text in 2-3 sentences...","Should provide a concise and accurate summary"
```

**Rubric CSV** (`use_case_id`, `criteria`, `max_points`, `description`):

```csv
use_case_id,criteria,max_points,description
1,Correctness,40,The function produces correct output for various inputs
1,Code Quality,30,The code is clean and follows best practices
1,Efficiency,30,The solution uses an efficient approach
```

Sample files are provided in the `samples/` directory.

### 2. Upload Files

Upload your use cases and rubric CSV files through the web interface.

### 3. Select Models

Choose which models you want to evaluate from the available list.

### 4. Run Evaluation

Click "Run Evaluation" to send prompts to selected models and have Claude judge the responses against your rubric.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── evaluate/   # Evaluation endpoint
│   │   └── models/     # Available models endpoint
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── FileUpload.tsx
│   ├── ModelSelector.tsx
│   ├── ResultsTable.tsx
│   └── RubricPreview.tsx
└── lib/
    ├── csv-parser.ts   # CSV parsing utilities
    ├── judge.ts        # Claude judge implementation
    ├── llm-clients.ts  # LLM provider clients
    └── types.ts        # TypeScript types
```

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Anthropic SDK
- OpenAI SDK
- Google Generative AI SDK

## License

MIT
