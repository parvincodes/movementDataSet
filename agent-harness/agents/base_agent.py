"""
Base Agent class for the Movement Dataset Agent Harness
Handles common functionality for all specialized agents
"""

import os
import json
from typing import Optional, Dict, Any
from abc import ABC, abstractmethod


class BaseAgent(ABC):
    """Abstract base class for all agents in the harness"""
    
    def __init__(self, name: str, model: str, config: Dict[str, Any] = None):
        """
        Initialize a base agent
        
        Args:
            name: Agent name for logging
            model: Claude model to use (e.g., "claude-sonnet-4-5-20250929")
            config: Optional configuration dictionary
        """
        self.name = name
        self.model = model
        self.config = config or {}
        self.context = {}
        
    def set_context(self, context: Dict[str, Any]) -> None:
        """
        Set context data that will be available to the agent
        
        Args:
            context: Dictionary of context information
        """
        self.context = context
        
    def add_context(self, key: str, value: Any) -> None:
        """Add a single context item"""
        self.context[key] = value
        
    def get_context(self, key: str, default=None) -> Any:
        """Retrieve a context item"""
        return self.context.get(key, default)
        
    @abstractmethod
    def execute(self, **kwargs) -> Dict[str, Any]:
        """
        Execute the agent's main task
        
        Returns:
            Dictionary with results and metadata
        """
        pass
    
    def format_result(self, success: bool, data: Any, error: str = None) -> Dict[str, Any]:
        """
        Format agent result in standard format
        
        Args:
            success: Whether execution was successful
            data: Result data
            error: Error message if unsuccessful
            
        Returns:
            Standardized result dictionary
        """
        return {
            "success": success,
            "agent": self.name,
            "model": self.model,
            "data": data,
            "error": error,
            "context": self.context
        }
    
    def log(self, message: str, level: str = "INFO") -> None:
        """Log message with agent context"""
        print(f"[{level}] {self.name}: {message}")


class ResearchAgent(BaseAgent):
    """Agent for researching exercises"""
    
    def execute(self, exercise_count: int = 10, focus: str = "strength and longevity", **kwargs) -> Dict[str, Any]:
        """
        Research exercises based on criteria
        
        Args:
            exercise_count: Number of exercises to research
            focus: Focus area for research
            
        Returns:
            Dictionary containing researched exercises
        """
        self.log(f"Starting research for {exercise_count} exercises focused on {focus}")
        
        # Placeholder - will be replaced with actual Claude API calls
        result = {
            "exercises": [],
            "research_notes": "Research agent ready to execute",
            "total_researched": exercise_count
        }
        
        return self.format_result(True, result)


class AnimationAgent(BaseAgent):
    """Agent for generating animation code"""
    
    def execute(self, exercise_data: Dict[str, Any], **kwargs) -> Dict[str, Any]:
        """
        Generate animation HTML for an exercise
        
        Args:
            exercise_data: Exercise specification
            
        Returns:
            Dictionary containing generated animation HTML
        """
        slug = exercise_data.get("slug", "unknown")
        self.log(f"Generating animation for {slug}")
        
        # Placeholder - will be replaced with actual Claude API calls
        result = {
            "slug": slug,
            "html": "<!-- Animation HTML will be generated here -->",
            "status": "ready_for_generation"
        }
        
        return self.format_result(True, result)


class ValidationAgent(BaseAgent):
    """Agent for validating animations"""
    
    def execute(self, animation_html: str, spec_path: str = None, **kwargs) -> Dict[str, Any]:
        """
        Validate animation HTML against SPEC
        
        Args:
            animation_html: HTML animation code to validate
            spec_path: Path to SPEC.md file
            
        Returns:
            Dictionary containing validation results
        """
        self.log("Validating animation against SPEC.md")
        
        # Placeholder - will be replaced with actual validation logic
        result = {
            "is_valid": True,
            "errors": [],
            "warnings": [],
            "checks_passed": ["SVG viewBox", "ID prefixes", "Animation loop", "Colors"]
        }
        
        return self.format_result(True, result)


class DatasetAgent(BaseAgent):
    """Agent for managing exercise dataset"""
    
    def execute(self, exercises: list, dataset_path: str = None, **kwargs) -> Dict[str, Any]:
        """
        Update dataset with new exercises
        
        Args:
            exercises: List of exercise metadata
            dataset_path: Path to exercises.json
            
        Returns:
            Dictionary containing update results
        """
        self.log(f"Updating dataset with {len(exercises)} exercises")
        
        # Placeholder - will be replaced with actual dataset updates
        result = {
            "exercises_added": len(exercises),
            "total_exercises": 25 + len(exercises),
            "timestamp": "2026-12-04T00:00:00Z"
        }
        
        return self.format_result(True, result)
