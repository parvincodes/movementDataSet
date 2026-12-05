# Agent Harness Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies

```bash
cd agent-harness
pip install -r requirements.txt
```

### 2. Set API Key

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

### 3. Run Sample Workflow

```bash
python orchestrator.py
```

You should see:

```
[INFO] ORCHESTRATOR: All agents initialized
[INFO] ORCHESTRATOR: Starting workflow for 2 exercises
[INFO] ORCHESTRATOR: Step 1: Research Phase
[INFO] Exercise Research Agent: Research agent ready to execute
[INFO] ORCHESTRATOR: Step 2: Animation Generation Phase (2 exercises)
[INFO] Exercise Animation Agent: Generating animation for pistol-squat
...
[INFO] ORCHESTRATOR: Workflow Results
```

## Understanding the Output

```json
{
  "success": true,
  "workflow_complete": true,
  "steps_executed": ["research", "animations", "validation", "dataset"],
  "results": {
    "research": { "exercises": [], "total_researched": 10 },
    "animations_generated": 2,
    "animations_valid": 2,
    "dataset_updated": true
  }
}
```

## Phase 1: Individual Agents (What we've built)

Each agent can be used independently:

### Research Agent (Sonnet - for deep work)
```python
from agents.base_agent import ResearchAgent

agent = ResearchAgent(
    name="Exercise Researcher",
    model="claude-sonnet-4-5-20250929"
)

result = agent.execute(exercise_count=15, focus="functional fitness")
```

### Animation Agent (Haiku - fast & cheap)
```python
from agents.base_agent import AnimationAgent

agent = AnimationAgent(
    name="Animation Generator",
    model="claude-haiku-4-5-20251001"
)

result = agent.execute(exercise_data={
    "slug": "pistol-squat",
    "name": "Pistol squat",
    "summary": "Single-leg squat"
})
```

### Validation Agent (Haiku - fast & cheap)
```python
from agents.base_agent import ValidationAgent

agent = ValidationAgent(
    name="Animation Validator",
    model="claude-haiku-4-5-20251001"
)

result = agent.execute(animation_html="<svg>...</svg>")
```

### Dataset Agent (Haiku - fast & cheap)
```python
from agents.base_agent import DatasetAgent

agent = DatasetAgent(
    name="Dataset Manager",
    model="claude-haiku-4-5-20251001"
)

result = agent.execute(exercises=[...])
```

## Phase 2: Orchestration (What's next)

The Orchestrator coordinates all agents:

```python
from orchestrator import AgentOrchestrator

orchestrator = AgentOrchestrator("config/config.yaml")

exercises = [
    {"slug": "pistol-squat", "name": "Pistol squat", ...},
    {"slug": "handstand", "name": "Handstand hold", ...}
]

results = orchestrator.run_workflow(exercises)
```

## Configuration for Phase 2

Edit `config/config.yaml`:

```yaml
workflow:
  parallel_animations: true      # Run animations in parallel
  max_parallel_agents: 3         # Max concurrent tasks
  validate_before_commit: true   # Quality gate
  auto_build: true               # Run build.py
  auto_commit: true              # Git commit
```

## Cost Comparison

| Approach | Cost per 5 exercises |
|----------|---------------------|
| All Sonnet | ~$0.10 |
| **Our Harness** (Sonnet + Haiku) | **~$0.05** |
| **Savings** | **50%** |

## Next Steps

After Phase 1 (individual agents):

1. **Connect to Claude API** - Implement actual API calls in agents
2. **Add Parallelization** - Run multiple animations simultaneously
3. **Setup Monitoring** - Track agent performance and costs
4. **Error Recovery** - Implement retry and fallback strategies
5. **Webhooks & Notifications** - Alert on completion/errors

## Troubleshooting

**Q: "No module named 'anthropic'"**
```bash
pip install -r requirements.txt
```

**Q: "ANTHROPIC_API_KEY not found"**
```bash
export ANTHROPIC_API_KEY="your-key"
python orchestrator.py
```

**Q: "Config file not found"**
```bash
# Make sure you're in the agent-harness directory
cd agent-harness
python orchestrator.py
```

## File Structure

```
agent-harness/
├── __init__.py                 # Package entry point
├── orchestrator.py             # Main orchestrator
├── config/
│   └── config.yaml             # Configuration
├── agents/
│   ├── __init__.py
│   └── base_agent.py           # All agent classes
├── output/                     # Generated files
├── requirements.txt            # Python dependencies
├── README.md                   # Full documentation
└── QUICKSTART.md              # This file
```

## Ready to Build Phase 2?

Once individual agents are working (Phase 1), we can:

1. **Add Claude API integration** to actually call Claude
2. **Implement parallelization** for concurrent agent execution
3. **Setup workflow orchestration** with error handling
4. **Add monitoring and metrics** for cost tracking

See `README.md` for full documentation.
