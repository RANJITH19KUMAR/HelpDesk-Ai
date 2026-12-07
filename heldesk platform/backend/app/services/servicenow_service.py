import os
import requests
import random
import time
from typing import Optional, Dict, Any
from dotenv import load_dotenv

load_dotenv()

SERVICENOW_INSTANCE_URL = os.getenv("SERVICENOW_INSTANCE_URL", "").rstrip("/")
SERVICENOW_USERNAME = os.getenv("SERVICENOW_USERNAME", "")
SERVICENOW_PASSWORD = os.getenv("SERVICENOW_PASSWORD", "")
SERVICENOW_MOCK_MODE = os.getenv("SERVICENOW_MOCK_MODE", "true").lower() in ("true", "1", "yes")

class ServiceNowService:
    @staticmethod
    def is_configured() -> bool:
        """Checks if real ServiceNow instance credentials are fully configured."""
        return bool(
            SERVICENOW_INSTANCE_URL 
            and SERVICENOW_USERNAME 
            and SERVICENOW_PASSWORD 
            and not SERVICENOW_MOCK_MODE
        )

    @classmethod
    def create_incident(cls, short_description: str, description: str, category: str = "Hardware", priority: str = "3") -> Dict[str, Any]:
        """
        Creates an incident in ServiceNow.
        Uses live REST Table API if configured, otherwise falls back to a clearly marked Mock Mode.
        """
        if not cls.is_configured():
            # Return clearly identified Mock Mode Incident
            mock_inc_number = f"INC{random.randint(100000, 999999)}"
            mock_sys_id = f"mock_{int(time.time())}_{random.randint(100, 999)}"
            return {
                "success": True,
                "mode": "MOCK",
                "incident_number": mock_inc_number,
                "sys_id": mock_sys_id,
                "status": "New",
                "message": "Created via ServiceNow Mock Integration (Configure real instance in .env to call live Table API)",
                "details": {
                    "short_description": short_description,
                    "category": category,
                    "priority": priority
                }
            }

        # Real ServiceNow Table API call
        endpoint = f"{SERVICENOW_INSTANCE_URL}/api/now/table/incident"
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        
        # Priority mapping for ServiceNow (1: Critical, 2: High, 3: Moderate, 4: Low)
        priority_map = {
            "Critical": "1",
            "High": "2",
            "Medium": "3",
            "Low": "4"
        }
        urgency = priority_map.get(priority, "3")

        payload = {
            "short_description": short_description,
            "description": description,
            "category": category.lower(),
            "urgency": urgency,
            "impact": urgency
        }

        try:
            response = requests.post(
                endpoint,
                auth=(SERVICENOW_USERNAME, SERVICENOW_PASSWORD),
                headers=headers,
                json=payload,
                timeout=10
            )
            if response.status_code in (200, 201):
                data = response.json().get("result", {})
                return {
                    "success": True,
                    "mode": "LIVE",
                    "incident_number": data.get("number", "INC-UNKNOWN"),
                    "sys_id": data.get("sys_id"),
                    "status": data.get("incident_state", "1"),
                    "message": "Incident successfully created in live ServiceNow instance."
                }
            else:
                return {
                    "success": False,
                    "mode": "LIVE_ERROR",
                    "status_code": response.status_code,
                    "message": f"ServiceNow API returned error: {response.text}"
                }
        except Exception as e:
            return {
                "success": False,
                "mode": "LIVE_EXCEPTION",
                "message": f"Failed to connect to ServiceNow instance: {str(e)}"
            }

    @classmethod
    def get_incident(cls, sys_id: str) -> Dict[str, Any]:
        """Fetches incident details from ServiceNow or mock store."""
        if not cls.is_configured():
            return {
                "success": True,
                "mode": "MOCK",
                "incident_number": f"INC00{sys_id[:5] if len(sys_id) >= 5 else '9988'}",
                "sys_id": sys_id,
                "state": "Open",
                "message": "Fetched from ServiceNow Mock Mode"
            }

        endpoint = f"{SERVICENOW_INSTANCE_URL}/api/now/table/incident/{sys_id}"
        headers = {"Accept": "application/json"}
        try:
            response = requests.get(
                endpoint,
                auth=(SERVICENOW_USERNAME, SERVICENOW_PASSWORD),
                headers=headers,
                timeout=10
            )
            if response.status_code == 200:
                data = response.json().get("result", {})
                return {
                    "success": True,
                    "mode": "LIVE",
                    "incident": data
                }
            return {"success": False, "message": response.text}
        except Exception as e:
            return {"success": False, "message": str(e)}

    @classmethod
    def update_incident_status(cls, sys_id: str, state: str) -> Dict[str, Any]:
        """Updates incident status in ServiceNow."""
        if not cls.is_configured():
            return {
                "success": True,
                "mode": "MOCK",
                "sys_id": sys_id,
                "state": state,
                "message": f"Status updated to '{state}' in ServiceNow Mock Mode"
            }

        endpoint = f"{SERVICENOW_INSTANCE_URL}/api/now/table/incident/{sys_id}"
        headers = {"Content-Type": "application/json", "Accept": "application/json"}
        payload = {"incident_state": state}
        try:
            response = requests.patch(
                endpoint,
                auth=(SERVICENOW_USERNAME, SERVICENOW_PASSWORD),
                headers=headers,
                json=payload,
                timeout=10
            )
            return {"success": response.status_code == 200, "data": response.json().get("result", {})}
        except Exception as e:
            return {"success": False, "message": str(e)}
