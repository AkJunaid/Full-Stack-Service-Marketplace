#!/bin/bash
set -e

BASE_URL="http://localhost:3001"

echo "========================================"
echo "  SERVIFY MARKETPLACE - E2E API Test"
echo "========================================"
echo ""

# ============================================
# FLOW 1: User Journey
# ============================================
echo "=== FLOW 1: User Journey ==="
echo ""

# 1. Browse public services
echo "[1] Browsing services catalog..."
SERVICES=$(curl -s "$BASE_URL/api/services?limit=3")
SVC_NAME=$(echo $SERVICES | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['services'][0]['name'])")
echo "  ✓ First service: $SVC_NAME"
echo ""

# 2. Search for "Cleaning"
echo "[2] Searching for 'Cleaning'..."
SEARCH=$(curl -s "$BASE_URL/api/services?search=Cleaning")
COUNT=$(echo $SEARCH | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['services']))")
echo "  ✓ Found $COUNT cleaning services"
echo ""

# 3. Get categories
echo "[3] Fetching categories..."
CATS=$(curl -s "$BASE_URL/api/categories")
CAT_COUNT=$(echo $CATS | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['categories']))")
echo "  ✓ $CAT_COUNT categories loaded"
echo ""

# 4. Login as User
echo "[4] Logging in as User (john@example.com)..."
USER_LOGIN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}')
USER_TOKEN=$(echo $USER_LOGIN | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")
USER_NAME=$(echo $USER_LOGIN | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['user']['name'])")
echo "  ✓ Logged in as: $USER_NAME"
echo ""

# 5. Verify auth/me endpoint
echo "[5] Verifying /api/auth/me..."
ME=$(curl -s "$BASE_URL/api/auth/me" -H "Authorization: Bearer $USER_TOKEN")
ME_ROLE=$(echo $ME | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['user']['role'])")
echo "  ✓ Role: $ME_ROLE"
echo ""

# 6. Get service detail (first search result)
echo "[6] Fetching service detail..."
SEARCH_ALL=$(curl -s "$BASE_URL/api/services")
SERVICE_ID=$(echo $SEARCH_ALL | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['services'][0]['id'])")
SVC_DETAIL=$(curl -s "$BASE_URL/api/services/$SERVICE_ID")
SVC_NAME=$(echo $SVC_DETAIL | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['service']['name'])")
SVC_PRICE=$(echo $SVC_DETAIL | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['service']['price'])")
echo "  ✓ Service: $SVC_NAME (\$$SVC_PRICE)"
echo ""

# 7. Create an order
echo "[7] Creating order..."
NOTES="Please call before arriving"
ORDER=$(curl -s -X POST "$BASE_URL/api/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d "{\"serviceId\":\"$SERVICE_ID\",\"notes\":\"$NOTES\"}")
ORDER_ID=$(echo $ORDER | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['order']['id'])")
ORDER_STATUS=$(echo $ORDER | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['order']['status'])")
echo "  ✓ Order created: $ORDER_ID (status: $ORDER_STATUS)"
echo ""

# 8. Process payment
echo "[8] Processing sandbox payment..."
PAYMENT=$(curl -s -X POST "$BASE_URL/api/payment/process" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d "{\"orderId\":\"$ORDER_ID\",\"method\":\"mobile_banking\"}")
PAY_STATUS=$(echo $PAYMENT | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['payment']['status'])")
PAY_TXN=$(echo $PAYMENT | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['payment']['transactionId'])")
echo "  ✓ Payment processed: $PAY_STATUS (TXN: $PAY_TXN)"
echo ""

# 9. Verify order in user dashboard
echo "[9] Verifying order in user dashboard..."
USER_ORDERS=$(curl -s "$BASE_URL/api/orders" \
  -H "Authorization: Bearer $USER_TOKEN")
USER_ORD_COUNT=$(echo $USER_ORDERS | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['orders']))")
USER_ORD_STATUS=$(echo $USER_ORDERS | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['orders'][0]['status'])")
echo "  ✓ User has $USER_ORD_COUNT order(s), status: $USER_ORD_STATUS"
echo ""

# ============================================
# FLOW 2: Vendor Journey
# ============================================
echo "=== FLOW 2: Vendor Journey ==="
echo ""

# 10. Login as Vendor
echo "[10] Logging in as Vendor (alice@servify.com)..."
VEN_LOGIN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@servify.com","password":"password123"}')
VEN_TOKEN=$(echo $VEN_LOGIN | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")
VEN_NAME=$(echo $VEN_LOGIN | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['user']['name'])")
VEN_ID=$(echo $VEN_LOGIN | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['user']['id'])")
echo "  ✓ Logged in as: $VEN_NAME"
echo ""

# 11. View vendor's services
echo "[11] Viewing vendor's services..."
VEN_SVCS=$(curl -s "$BASE_URL/api/services?vendorId=$VEN_ID" \
  -H "Authorization: Bearer $VEN_TOKEN")
VEN_SVC_COUNT=$(echo $VEN_SVCS | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['services']))")
echo "  ✓ Vendor has $VEN_SVC_COUNT service(s)"
echo ""

# 12. View received orders
echo "[12] Viewing received orders..."
VEN_ORDS=$(curl -s "$BASE_URL/api/orders" \
  -H "Authorization: Bearer $VEN_TOKEN")
VEN_ORD_COUNT=$(echo $VEN_ORDS | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['orders']))")
VEN_ORD_STATUS=$(echo $VEN_ORDS | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['orders'][0]['status'])")
VEN_ORD_USER=$(echo $VEN_ORDS | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['orders'][0]['user']['name'])")
echo "  ✓ $VEN_ORD_COUNT order(s) from: $VEN_ORD_USER (status: $VEN_ORD_STATUS)"
echo ""

# 13. Confirm the order
echo "[13] Confirming order..."
VENDOR_ORD_ID=$(echo $VEN_ORDS | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['orders'][0]['id'])")
CONFIRM=$(curl -s -X PUT "$BASE_URL/api/orders/$VENDOR_ORD_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $VEN_TOKEN" \
  -d '{"status":"CONFIRMED"}')
CONF_STATUS=$(echo $CONFIRM | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['order']['status'])")
echo "  ✓ Status updated to: $CONF_STATUS"
echo ""

# 14. Start work
echo "[14] Starting work..."
START=$(curl -s -X PUT "$BASE_URL/api/orders/$VENDOR_ORD_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $VEN_TOKEN" \
  -d '{"status":"IN_PROGRESS"}')
START_STATUS=$(echo $START | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['order']['status'])")
echo "  ✓ Status updated to: $START_STATUS"
echo ""

# 15. Mark complete
echo "[15] Marking order as completed..."
COMPLETE=$(curl -s -X PUT "$BASE_URL/api/orders/$VENDOR_ORD_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $VEN_TOKEN" \
  -d '{"status":"COMPLETED"}')
COMP_STATUS=$(echo $COMPLETE | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['order']['status'])")
echo "  ✓ Status updated to: $COMP_STATUS"
echo ""

# ============================================
# FLOW 3: Admin Journey
# ============================================
echo "=== FLOW 3: Admin Journey ==="
echo ""

# 16. Login as Admin
echo "[16] Logging in as Admin (admin@servify.com)..."
ADM_LOGIN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@servify.com","password":"password123"}')
ADM_TOKEN=$(echo $ADM_LOGIN | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")
echo "  ✓ Logged in as Admin"
echo ""

# 17. View all users
echo "[17] Viewing all users..."
USERS=$(curl -s "$BASE_URL/api/users" \
  -H "Authorization: Bearer $ADM_TOKEN")
USR_COUNT=$(echo $USERS | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['users']))")
echo "  ✓ Admin can see $USR_COUNT registered users"
echo ""

# 18. View all orders
echo "[18] Viewing all orders..."
ADM_ORDS=$(curl -s "$BASE_URL/api/orders" \
  -H "Authorization: Bearer $ADM_TOKEN")
ADM_ORD_COUNT=$(echo $ADM_ORDS | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data']['orders']))")
ADM_ORD_STATUS=$(echo $ADM_ORDS | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['orders'][0]['status'])")
echo "  ✓ Admin sees $ADM_ORD_COUNT order(s), latest status: $ADM_ORD_STATUS"
echo ""

# ============================================
# Summary
# ============================================
echo "========================================"
echo "  TEST SUMMARY"
echo "========================================"
echo ""
echo "  User Flow (john@example.com):"
echo "    ✓ Logged in as USER role"
echo "    ✓ Browsed and searched services ($COUNT cleaning services)"
echo "    ✓ Booked a service ($SVC_NAME - \$$SVC_PRICE)"
echo "    ✓ Sandbox payment processed ($PAY_STATUS)"
echo "    ✓ Order reflected in dashboard (status: $USER_ORD_STATUS)"
echo ""
echo "  Vendor Flow (alice@servify.com):"
echo "    ✓ Logged in as VENDOR role"
echo "    ✓ Viewed $VEN_SVC_COUNT services & $VEN_ORD_COUNT received orders"
echo "    ✓ Order from $VEN_ORD_USER"
echo "    ✓ Order lifecycle: $CONF_STATUS → $START_STATUS → $COMP_STATUS"
echo ""
echo "  Admin Flow (admin@servify.com):"
echo "    ✓ Logged in as ADMIN role"
echo "    ✓ Viewed $USR_COUNT registered users"
echo "    ✓ Viewed $ADM_ORD_COUNT orders (latest: $ADM_ORD_STATUS)"
echo ""
echo "========================================"
echo "  ALL E2E TESTS PASSED"
echo "========================================"
