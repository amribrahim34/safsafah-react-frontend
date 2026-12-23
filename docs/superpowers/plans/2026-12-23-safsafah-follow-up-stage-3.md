# Safsafah Follow-up, Stage 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Check-in and refill reminders that appear on Today by themselves, and a daily summary email.

**Spec:** `docs/superpowers/specs/2026-12-23-safsafah-follow-up-design.md`

## Rules

- Order marked COMPLETED: a `check_in` reminder due in **5** days, and a `refill` reminder per item whose product has `refill_days`, due in `refill_days x quantity` days. Dates are Cairo days.
- A customer marked do-not-contact gets none, and marking closes the ones already open.
- Buying the same product again closes its open refill reminder.
- Leaving COMPLETED (refund, cancel) closes them. Past orders get none.
- "No answer" on an order must never move a check-in or refill date.
- Summary email at **10:00** Africa/Cairo to the admins, only when Today is not empty. Names and counts, no phone numbers.

## Review Focus

- Completing, undoing and completing again leaves one open reminder of each kind.
- A product without `refill_days` gets no refill reminder.
- A reminder failure never blocks the status change.
- The email is not sent when nothing is waiting.

## Tasks

1. **API** (`safsafah-laravel`): migration adding `products.refill_days` and `crm_follow_ups.product_id`; `CrmReminderService`; hook in `CrmOrderSync`; product requests, model and resource; `CrmFollowUpResource.product_name`; `crm:daily-summary` command, mail and schedule. Tests in `tests/Feature/Crm/CrmReminderTest.php`.
2. **Admin** (`safsafah-admin`): "lasts about N days" field on the product form; reminder kind and ready WhatsApp text on Today and the customer page.
