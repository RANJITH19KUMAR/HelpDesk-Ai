import os
import re
import json
import requests
from typing import Dict, Any, Optional, List
from dotenv import load_dotenv

load_dotenv()

HF_API_KEY = os.getenv("HUGGINGFACE_API_KEY", "").strip()
HF_MODEL = os.getenv("HUGGINGFACE_MODEL", "meta-llama/Llama-3.2-3B-Instruct").strip()

class AIService:
    @staticmethod
    def is_hf_configured() -> bool:
        return bool(HF_API_KEY and len(HF_API_KEY) > 5)

    @classmethod
    def _call_hf_inference(cls, prompt: str, max_tokens: int = 500) -> Optional[str]:
        """Calls Hugging Face Inference API / Router endpoint."""
        if not cls.is_hf_configured():
            return None

        # Newer HF Router API endpoint or standard inference endpoint
        endpoints = [
            f"https://api-inference.huggingface.co/models/{HF_MODEL}",
            f"https://router.huggingface.co/hf-inference/models/{HF_MODEL}"
        ]
        
        headers = {
            "Authorization": f"Bearer {HF_API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "inputs": prompt,
            "parameters": {
                "max_new_tokens": max_tokens,
                "temperature": 0.2,
                "return_full_text": False
            }
        }

        for url in endpoints:
            try:
                response = requests.post(url, headers=headers, json=payload, timeout=15)
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list) and len(data) > 0:
                        return data[0].get("generated_text", "").strip()
                    elif isinstance(data, dict):
                        return data.get("generated_text", "").strip()
                elif response.status_code == 503:
                    # Model loading on HF
                    continue
            except Exception as e:
                print(f"[AIService] HF Inference call error to {url}: {e}")
                continue
        return None

    @classmethod
    def classify_ticket(cls, title: str, description: str) -> Dict[str, Any]:
        """
        Classifies ticket into Category, Priority, and generates Summary.
        Uses Hugging Face LLM if configured; otherwise uses deterministic semantic rule engine.
        """
        content = f"Title: {title}\nDescription: {description}"
        
        prompt = f"""You are an IT Service Desk triage expert. Analyze the following IT issue:
{content}

Respond strictly in valid JSON format with three keys:
- "category": One of ["Hardware", "Software", "Network", "Access", "Email", "Other"]
- "priority": One of ["Low", "Medium", "High", "Critical"]
- "summary": A concise 1-sentence executive summary of the issue.

JSON:"""

        llm_output = cls._call_hf_inference(prompt, max_tokens=150)
        
        if llm_output:
            try:
                # Extract JSON from response
                match = re.search(r"\{.*\}", llm_output, re.DOTALL)
                if match:
                    parsed = json.loads(match.group(0))
                    valid_cats = ["Hardware", "Software", "Network", "Access", "Email", "Other"]
                    valid_prios = ["Low", "Medium", "High", "Critical"]
                    
                    cat = parsed.get("category", "Software")
                    prio = parsed.get("priority", "Medium")
                    summary = parsed.get("summary", f"{title} - Reported issue.")
                    
                    if cat not in valid_cats:
                        cat = cls._fallback_category(title, description)
                    if prio not in valid_prios:
                        prio = cls._fallback_priority(title, description)
                        
                    return {
                        "category": cat,
                        "priority": prio,
                        "summary": summary,
                        "model_used": f"Hugging Face ({HF_MODEL})",
                        "is_fallback": False
                    }
            except Exception as parse_err:
                print(f"[AIService] Failed to parse HF LLM output: {parse_err}")

        # Fallback rule-based analyzer with clearly labeled metadata
        cat = cls._fallback_category(title, description)
        prio = cls._fallback_priority(title, description)
        summary = cls._fallback_summary(title, description)
        
        return {
            "category": cat,
            "priority": prio,
            "summary": summary,
            "model_used": "Deterministic IT Semantic Classifier (Demo Mode: HF Key not configured or unavailable)",
            "is_fallback": True
        }

    @classmethod
    def generate_resolution(cls, issue_text: str, kb_articles: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Generates automated troubleshooting steps / self-heal instructions based on KB articles.
        """
        context_str = ""
        for i, art in enumerate(kb_articles, 1):
            context_str += f"\n[Article {i}: {art.get('title', '')}]\nSolution Steps: {art.get('solution_steps', '')}\n"

        prompt = f"""You are an IT Support Automated Self-Heal Agent.
A user reported this IT issue:
"{issue_text}"

Relevant Knowledge Base Articles:
{context_str if context_str else "No specific knowledge article found."}

Provide a clear, step-by-step troubleshooting guide for the user to resolve the problem. Keep the instructions crisp, actionable, and numbered. Do not execute any real OS commands."""

        llm_output = cls._call_hf_inference(prompt, max_tokens=350)
        if llm_output:
            return {
                "solution": llm_output.strip(),
                "model_used": f"Hugging Face ({HF_MODEL})",
                "is_fallback": False,
                "sources": [a.get("title") for a in kb_articles]
            }

        # Rule-based grounded fallback
        if kb_articles:
            top_article = kb_articles[0]
            solution = f"Recommended steps based on '{top_article.get('title')}':\n\n{top_article.get('solution_steps')}\n\nAdditional tips: Please verify if the issue persists after following the steps above."
            sources = [a.get("title") for a in kb_articles]
        else:
            solution = f"General IT Troubleshooting for '{issue_text}':\n1. Check your network and power cables.\n2. Save open work and restart the application or computer.\n3. Verify your system credentials and corporate VPN connection.\n4. If the issue remains unresolved, please create a support ticket."
            sources = []

        return {
            "solution": solution,
            "model_used": "Local Grounded Engine (Demo Mode: HF Key not configured or unavailable)",
            "is_fallback": True,
            "sources": sources
        }

    @classmethod
    def generate_chat_answer(cls, question: str, kb_articles: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        RAG Chatbot grounded answer generator.
        If no relevant articles exist or similarity is poor, explicitly states no matching article was found.
        """
        if not kb_articles:
            return {
                "answer": "I could not find any matching knowledge base articles for your inquiry. Would you like to create a support ticket so our IT team can assist you?",
                "can_create_ticket": True,
                "sources": [],
                "model_used": "RAG Rule Engine",
                "is_fallback": False
            }

        context_str = ""
        for i, art in enumerate(kb_articles, 1):
            context_str += f"\n--- Article {i}: {art.get('title')} ---\nDescription: {art.get('description')}\nResolution: {art.get('solution_steps')}\n"

        prompt = f"""You are the AI-ITSM Helpdesk Virtual Assistant. Answer the user's question ONLY using the provided Knowledge Base context.
If the context does not contain enough information to answer the question, state: "I could not find a relevant knowledge base article for this issue, but you can submit an IT ticket."

Knowledge Base Context:
{context_str}

User Question: {question}

Helpful Grounded Answer:"""

        llm_output = cls._call_hf_inference(prompt, max_tokens=300)
        if llm_output:
            return {
                "answer": llm_output.strip(),
                "can_create_ticket": True,
                "sources": [a.get("title") for a in kb_articles],
                "model_used": f"Hugging Face ({HF_MODEL})",
                "is_fallback": False
            }

        # Grounded fallback using top KB article
        top = kb_articles[0]
        answer = f"According to our knowledge article **'{top.get('title')}'**:\n\n{top.get('solution_steps')}\n\n*If this does not resolve your problem, you can click below to create a support ticket.*"
        return {
            "answer": answer,
            "can_create_ticket": True,
            "sources": [a.get("title") for a in kb_articles],
            "model_used": "Local RAG Synthesizer (Demo Mode: HF Key not configured or unavailable)",
            "is_fallback": True
        }

    # ================= Fallback Rule Helpers =================
    @staticmethod
    def _fallback_category(title: str, description: str) -> str:
        text = f"{title} {description}".lower()
        if any(w in text for w in ["wifi", "wi-fi", "network", "vpn", "ip address", "dns", "ping", "internet", "lan", "slow connection", "bandwidth"]):
            return "Network"
        if any(w in text for w in ["laptop", "monitor", "screen", "keyboard", "mouse", "printer", "battery", "hardware", "docking", "usb", "ram", "overheating", "power"]):
            return "Hardware"
        if any(w in text for w in ["password", "login", "sso", "access", "permission", "unlock", "account", "mfa", "2fa", "locked", "authenticator"]):
            return "Access"
        if any(w in text for w in ["outlook", "email", "mailbox", "exchange", "phishing", "spam", "inbox", "mail"]):
            return "Email"
        if any(w in text for w in ["excel", "teams", "slack", "chrome", "vscode", "software", "install", "crash", "bug", "app", "license", "update", "error code"]):
            return "Software"
        return "Other"

    @staticmethod
    def _fallback_priority(title: str, description: str) -> str:
        text = f"{title} {description}".lower()
        if any(w in text for w in ["outage", "production down", "all users", "emergency", "critical", "security breach", "ransomware", "server down"]):
            return "Critical"
        if any(w in text for w in ["urgent", "blocked", "cannot work", "cannot access", "deadline", "crashed", "fails repeatedly"]):
            return "High"
        if any(w in text for w in ["slow", "intermittent", "error", "glitch", "warning", "update"]):
            return "Medium"
        return "Low"

    @staticmethod
    def _fallback_summary(title: str, description: str) -> str:
        desc_clean = description.strip().replace("\n", " ")
        if len(desc_clean) > 90:
            return f"{title}: {desc_clean[:87]}..."
        return f"{title}: {desc_clean}"
