# Agent Harness for Movement Dataset

A multi-agent orchestration system for automating exercise animation generation, validation, and dataset management.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR                          │
│            (Coordinates the workflow)                    │
└──────────────────┬──────────────────────────────────────┘
                   │
        ┌──────────┼──────────┬──────────┬──────────┐
        │          │          │          │          │
        ▼          ▼          ▼          ▼          ▼
    ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
    │Research│ │Animation│Validation Dataset
    │ Agent  │ │ Agent  │ Agent    Agent
    │(Sonnet)│ │(Haiku) │ (Haiku)  (Haiku)
    └────────┘ └────────┘ └────────┘ └────────┘
    └─────────────────────────────────────────────┘
              Specialized Agents
              (Different Models)
```

## Agents

### 1. **Research Agent** (Claude Sonnet 4.5)
- **Cost**: Higher (more capable)
- **Purpose**: Deep research on functional exercises
- **Input**: Exercise count, focus area
- **Output**: Detailed exercise specifications
- **Use case**: Finding new exercises, analyzing movement patterns

### 2. **Animation Agent** (Claude Haiku)
- **Cost**: Low (fast)
- **Purpose**: Generate SVG animation HTML code
- **Input**: Exercise specification
- **Output**: Complete HTML animation fragment
- **Use case**: Creating animation code following SPEC.md

### 3. **Validation Agent** (Claude Haiku)
- **Cost**: Low (fast)
- **Purpose**: Validate animations against SPEC.md
- **Input**: Animation HTML
- **Output**: Validation report with errors/warnings
- **Use case**: Quality assurance before commit

### 4. **Dataset Agent** (Claude Haiku)
- **Cost**: Low (fast)
- **Purpose**: Update exercises.json with metadata
- **Input**: List of validated exercises
- **Output**: Updated dataset status
- **Use case**: Maintaining dataset consistency

## Workflow Phases

```
Phase 1: Research
├─ Research exercises for longevity/strength
├─ Compile specifications
└─ Generate exercise metadata

Phase 2: Animation Generation (Parallel)
├─ Generate animation for Exercise 1
├─ Generate animation for Exercise 2
├─ Generate animation for Exercise N
└─ All run in parallel (3 max concurrent)

Phase 3: Validation (Parallel)
├─ Validate Exercise 1 animation
├─ Validate Exercise 2 animation
├─ Validate Exercise N animation
└─ Check for SPEC compliance

Phase 4: Dataset Update
├─ Filter validated exercises
├─ Update exercises.json
└─ Update index.html

Phase 5: Post-Processing
├─ Run build script (python3 tools/build.py)
├─ Run tests
└─ Auto-commit to git
```

## Setup

### Installation

```bash
# Navigate to agent-harness directory
cd agent-harness

# Install dependencies
pip install -r requirements.txt

# Ensure you have ANTHROPIC_API_KEY set
export ANTHROPIC_API_KEY="your-key-here"
```

### Configuration

Edit `config/config.yaml` to customize:
- Model assignments (which agent uses which model)
- Temperature and token limits
- Paths to files
- Workflow settings (parallelization, auto-build, auto-commit)

## Usage

### Basic Usage

```python
from orchestrator import AgentOrchestrator

# Initialize orchestrator
orchestrator = AgentOrchestrator("config/config.yaml")

# Define exercises to generate
exercises = [
    {
        "slug": "pistol-squat",
        "name": "Pistol squat",
        "summary": "Single-leg squat to full depth"
    },
    {
        "slug": "handstand-hold",
        "name": "Handstand hold",
        "summary": "Upright inversion hold"
    }
]

# Run workflow
results = orchestrator.run_workflow(exercises)

# Print results
print(results)
```

### Command Line

```bash
# Run orchestrator with sample exercises
python orchestrator.py

# Run with custom exercises (future enhancement)
python orchestrator.py --exercises exercises.json
```

### Individual Agent Usage

```python
from agents.base_agent import ResearchAgent

agent = ResearchAgent(
    name="Research Agent",
    model="claude-sonnet-4-5-20250929"
)

result = agent.execute(
    exercise_count=10,
    focus="strength and longevity"
)

print(result)
```

## Configuration Options

### Model Selection

```yaml
models:
  research: "claude-sonnet-4-5-20250929"    # Most capable, higher cost
  animation: "claude-haiku-4-5-20251001"    # Fast, low cost
  validation: "claude-haiku-4-5-20251001"   # Fast, low cost
  dataset: "claude-haiku-4-5-20251001"      # Fast, low cost
```

### Workflow Settings

```yaml
workflow:
  parallel_animations: true        # Generate animations in parallel
  max_parallel_agents: 3           # Max concurrent agents
  validate_before_commit: true     # Validate all animations
  auto_build: true                 # Run build.py after completion
  auto_commit: true                # Auto-commit to git
```

## Results and Output

Each workflow execution produces:

```
output/
├── research_results.json
├── animations/
│   ├── exercise1.html
│   ├── exercise2.html
│   └── ...
├── validation_report.json
└── workflow_summary.json
```

## Cost Analysis

**Example: Adding 5 Exercises**

```
Research Agent (Sonnet):     1 call   = ~$0.03
Animation Agent (Haiku):     5 calls  = ~$0.01
Validation Agent (Haiku):    5 calls  = ~$0.01
Dataset Agent (Haiku):       1 call   = ~$0.00

Total: ~$0.05 per batch
```

Compare to: One Sonnet call for all tasks = ~$0.10

**Savings: ~50% with multi-agent approach**

## Error Handling

The orchestrator implements:
- Retry logic (3 retries, 2 second delays)
- Graceful degradation (partial results on failure)
- Detailed error logging
- Validation gates (only valid exercises proceed)

## Future Enhancements

- [ ] Parallel agent execution (true concurrency)
- [ ] Database integration for exercise tracking
- [ ] Webhook notifications on completion
- [ ] Web UI for managing workflows
- [ ] Advanced filtering and exercise categorization
- [ ] GIF export coordination (see `record_gifs.py`)
- [ ] Performance benchmarking and metrics
- [ ] Agent feedback loops and improvement

## Troubleshooting

### "ANTHROPIC_API_KEY not found"
```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

### "No module named 'anthropic'"
```bash
pip install -r requirements.txt
```

### "Cannot find SPEC.md"
Check that `config/config.yaml` paths are correct relative to your working directory.

## Documentation

- `ORCHESTRATOR_DESIGN.md` - Detailed architecture
- `AGENT_SPECIFICATION.md` - Individual agent specs
- `WORKFLOW_GUIDE.md` - Step-by-step workflow guide

## Contributing

When adding new agents:
1. Extend `BaseAgent` class
2. Implement `execute()` method
3. Add configuration to `config.yaml`
4. Register in `AgentOrchestrator._initialize_agents()`
5. Add workflow step in `run_workflow()`
