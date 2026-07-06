"""
backend/utils.py

Shared response helpers used by all views.

Every API response follows one of two shapes:

Success:
    {
        "success": true,
        "message": "...",
        "data":    { ... }
    }

Error:
    {
        "success": false,
        "message": "...",
        "errors":  { ... }   ← optional, omitted when None
    }
"""

from rest_framework.response import Response
from rest_framework import status as http_status


def success_response(message: str, data=None, status=http_status.HTTP_200_OK) -> Response:
    """Return a standardised success envelope."""
    payload = {
        "success": True,
        "message": message,
        "data":    data if data is not None else {},
    }
    return Response(payload, status=status)


def error_response(message: str, errors=None, status=http_status.HTTP_400_BAD_REQUEST) -> Response:
    """Return a standardised error envelope."""
    payload: dict = {
        "success": False,
        "message": message,
    }
    if errors is not None:
        payload["errors"] = errors
    return Response(payload, status=status)
