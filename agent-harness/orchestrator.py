"""
Orchestrator for the Movement Dataset Agent Harness
Coordinates multiple agents to execute the full exercise generation pipeline
"""

import os
import json
import yaml
from typing import Dict, List, Any, Optional
from pathlib import Path
from agents.base_agent import ResearchAgent, AnimationAgent, ValidationAgent, DatasetAgent


class AgentOrchestrator:
    """Main orchestrator for coordinating agents"""
    
    def __init__(self, config_path: str = "config/config.yaml"):
        """
        Initialize orchestrator with configuration
        
        Args:
            config_path: Path to configuration YAML file
        """
        self.config_path = config_path
        self.config = self._load_config()
        self.agents = {}
        self.results = {}
        self._initialize_agents()
        
    def _load_config(self) -> Dict[str, Any]:
        """Load configuration from YAML file"""
        with open(self.config_path, 'r') as f:
            return yaml.safe_load(f)
    
    def _initialize_agents(self) -> None:
        """Initialize all agents based on configuration"""
        agents_config = self.config.get("agents", {})
        
        self.agents["research"] = ResearchAgent(
            name=agents_config["research"]["name"],
            model=agents_config["research"]["model"],
            config=agents_config["research"]
        )
        
        self.agents["animation"] = AnimationAgent(
            name=agents_config["animation"]["name"],
            model=agents_config["animation"]["model"],
            config=agents_config["animation"]
        )
        
        self.agents["validation"] = ValidationAgent(
            name=agents_config["validation"]["name"],
            model=agents_config["validation"]["model"],
            config=agents_config["validation"]
        )
        
        self.agents["dataset"] = DatasetAgent(
            name=agents_config["dataset"]["name"],
            model=agents_config["dataset"]["model"],
            config=agents_config["dataset"]
        )
        
        self.log("All agents initialized")
    
    def log(self, message: str, level: str = "INFO") -> None:
        """Log orchestrator messages"""
        print(f"[{level}] ORCHESTRATOR: {message}")
    
    def run_workflow(self, exercise_specs: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Execute the full workflow for generating exercises
        
        Workflow:
        1. Research: Compile exercise specifications (if needed)
        2. Animation: Generate animation code for each exercise (parallel)
        3. Validation: Validate each animation (parallel)
        4. Dataset: Update dataset with new exercises
        
        Args:
            exercise_specs: List of exercise specifications to process
            
        Returns:
            Dictionary with workflow results
        """
        self.log(f"Starting workflow for {len(exercise_specs)} exercises")
        
        workflow_config = self.config.get("workflow", {})
        
        try:
            # Step 1: Research (if needed)
            research_result = self._run_research_step()
            self.results["research"] = research_result
            
            # Step 2: Generate animations (potentially in parallel)
            animation_results = self._run_animation_step(exercise_specs)
            self.results["animations"] = animation_results
            
            # Step 3: Validate animations
            validation_results = self._run_validation_step(animation_results)
            self.results["validation"] = validation_results
            
            # Step 4: Update dataset
            dataset_result = self._run_dataset_step(exercise_specs, validation_results)
            self.results["dataset"] = dataset_result
            
            # Step 5: Post-processing
            if workflow_config.get("auto_build"):
                self._run_build_step()
            
            if workflow_config.get("auto_commit"):
                self._run_commit_step()
            
            return self._format_workflow_results()
            
        except Exception as e:
            self.log(f"Workflow failed: {str(e)}", level="ERROR")
            return {
                "success": False,
                "error": str(e),
                "partial_results": self.results
            }
    
    def _run_research_step(self) -> Dict[str, Any]:
        """Run research agent"""
        self.log("Step 1: Research Phase")
        result = self.agents["research"].execute(
            exercise_count=10,
            focus="strength and longevity"
        )
        self.log(f"Research complete: {result['success']}")
        return result
    
    def _run_animation_step(self, exercise_specs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Run animation agents for each exercise"""
        self.log(f"Step 2: Animation Generation Phase ({len(exercise_specs)} exercises)")
        
        results = []
        for spec in exercise_specs:
            result = self.agents["animation"].execute(exercise_data=spec)
            results.append(result)
            self.log(f"Generated animation for {spec.get('slug')}")
        
        return results
    
    def _run_validation_step(self, animation_results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Run validation agents for each animation"""
        self.log(f"Step 3: Validation Phase ({len(animation_results)} animations)")
        
        results = []
        for anim_result in animation_results:
            if anim_result.get("success"):
                result = self.agents["validation"].execute(
                    animation_html=anim_result["data"].get("html", "")
                )
                results.append(result)
        
        return results
    
    def _run_dataset_step(self, exercise_specs: List[Dict[str, Any]], 
                         validation_results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Run dataset agent to update exercises.json"""
        self.log("Step 4: Dataset Update Phase")
        
        # Filter only validated exercises
        valid_exercises = [spec for spec in exercise_specs 
                          if spec.get("slug") in [v["data"]["slug"] 
                                                  for v in validation_results 
                                                  if v.get("success")]]
        
        result = self.agents["dataset"].execute(exercises=valid_exercises)
        self.log(f"Dataset updated with {result['data'].get('exercises_added', 0)} exercises")
        return result
    
    def _run_build_step(self) -> None:
        """Run build script"""
        self.log("Step 5: Building project")
        os.system("cd ../.. && python3 tools/build.py")
    
    def _run_commit_step(self) -> None:
        """Commit changes to git"""
        self.log("Step 6: Committing to git")
        os.system("cd ../.. && git add -A && git commit -m 'Auto-generated exercises via agent harness'")
    
    def _format_workflow_results(self) -> Dict[str, Any]:
        """Format final workflow results"""
        return {
            "success": True,
            "workflow_complete": True,
            "steps_executed": list(self.results.keys()),
            "results": {
                "research": self.results.get("research", {}).get("data"),
                "animations_generated": len(self.results.get("animations", [])),
                "animations_valid": sum(1 for v in self.results.get("validation", []) 
                                       if v.get("success")),
                "dataset_updated": self.results.get("dataset", {}).get("success", False)
            }
        }
    
    def get_results(self) -> Dict[str, Any]:
        """Return all recorded results"""
        return self.results


def main():
    """Main entry point for orchestrator"""
    # Example usage
    orchestrator = AgentOrchestrator("config/config.yaml")
    
    # Sample exercises to process
    sample_exercises = [
        {
            "slug": "pistol-squat",
            "name": "Pistol squat",
            "summary": "Single-leg squat to full depth"
        },
        {
            "slug": "handstand-hold",
            "name": "Handstand hold",
            "summary": "Upright inversion hold against wall"
        }
    ]
    
    # Run workflow
    results = orchestrator.run_workflow(sample_exercises)
    
    # Print results
    print("\n" + "="*50)
    print("WORKFLOW RESULTS")
    print("="*50)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
