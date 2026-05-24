from app.utils.masking import mask_sensitive_text


def test_masks_account_number():
    text = "Debited INR 500 from A/C XX1234. Bal Rs 10000"
    masked = mask_sensitive_text(text)
    assert "1234" not in masked or "****" in masked


def test_masks_card():
    text = "Card 4111 1111 1111 1111 used"
    masked = mask_sensitive_text(text)
    assert "4111" not in masked


def test_masks_phone():
    text = "Contact 9876543210 for support"
    masked = mask_sensitive_text(text)
    assert "9876543210" not in masked
