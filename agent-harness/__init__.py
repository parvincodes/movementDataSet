"""
Agent Harness for Movement Dataset
Multi-agent orchestration system for exercise animation generation
"""

__version__ = "1.0.0"
__author__ = "Claude Code"

from .orchestrator import AgentOrchestrator
from .agents.base_agent import BaseAgent, ResearchAgent, AnimationAgent, ValidationAgent, DatasetAgent

__all__ = [
    "AgentOrchestrator",
    "BaseAgent",
    "ResearchAgent",
    "AnimationAgent",
    "ValidationAgent",
    "DatasetAgent",
]
