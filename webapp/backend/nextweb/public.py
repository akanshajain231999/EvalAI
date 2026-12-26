"""Public contact persists via EvalAI's serializer with local-only notification capture."""

from dj_rest_auth.registration.views import RegisterView
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from rest_framework.decorators import (
    api_view,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from web.serializers import ContactSerializer

from .access import require_mapping


class ContactThrottle(UserRateThrottle):
    scope = "contact_form"
    rate = "12/min"


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([ContactThrottle])
@transaction.atomic
def contact(request):
    require_mapping(request.data)
    user = request.user
    data = (
        request.data.dict()
        if hasattr(request.data, "dict")
        else dict(request.data)
    )
    if user.is_authenticated:
        data.update(name=user.username, email=user.email)
    if not getattr(settings, "NEXTWEB_LOCAL_EVALUATOR", False):
        from web.views import contact_us

        # EvalAI's notice to its team reads the name and email from the request.
        request._full_data = data
        return contact_us.cls().post(request)
    serializer = ContactSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    row = serializer.save()
    send_mail(
        "Local EvalAI contact",
        f"{row.name} <{row.email}>\n\n{row.message}",
        None,
        ["support@example.invalid"],
    )
    return Response(
        {"message": "Message saved in the local outbox."}, status=201
    )


class UsernameThrottle(UserRateThrottle):
    scope = "username_check"
    rate = "30/min"


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([UsernameThrottle])
def username(request):
    """Say whether a new account can have this username, by sign-up's own rules."""
    name = str(require_mapping(request.data).get("username", ""))
    if "@" in name:
        # Some usernames are email addresses. Do not reveal who has an account.
        return Response({"available": None, "message": ""})
    form = RegisterView.serializer_class(data={"username": name})
    form.is_valid()
    error = next(iter(form.errors.get("username", [])), None)
    if error is None:
        return Response({"available": True, "message": ""})
    message = {
        "username_taken": "This username is taken. Try another one.",
        "invalid": "Use only letters, numbers or @ . _ + -",
    }.get(error.code, str(error))
    return Response({"available": False, "message": message})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def verified(request):
    from allauth.account.models import EmailAddress

    addresses = EmailAddress.objects.filter(user=request.user)
    return Response(
        {
            "verified": addresses.filter(
                verified=True, email__iexact=request.user.email
            ).exists(),
            "pending_email": addresses.filter(verified=False)
            .order_by("-pk")
            .values_list("email", flat=True)
            .first(),
        }
    )
