# 🩸 Life Drops — All Postman Routes

> **Base URL:** `http://localhost:5000`
> **Start server:** `npm run dev`
> **Auth Header (protected routes):** `Authorization: Bearer <token>`
> **All body requests:** Set `Content-Type: application/json`

---

## 1. HEALTH CHECK

```
GET  http://localhost:5000/health
Auth: None
Body: None
```

---

## 2. AUTH ROUTES

### 2.1 Register
```
POST  http://localhost:5000/api/auth/register
Auth: None
Body (JSON):
{
  "name": "Laiba Usman",
  "email": "laiba@example.com",
  "password": "password123",
  "phone": "03001234567",
  "city": "Lahore"
}
```

### 2.2 Login
```
POST  http://localhost:5000/api/auth/login
Auth: None
Body (JSON):
{
  "email": "laiba@example.com",
  "password": "password123"
}
```
⚠️ Response se "token" copy karo aur baqi protected routes mai use karo.

### 2.3 Get My Profile
```
GET  http://localhost:5000/api/auth/me
Auth: Bearer <token>
Body: None
```

### 2.4 Logout
```
POST  http://localhost:5000/api/auth/logout
Auth: Bearer <token>
Body: None
```

---

## 3. USER ROUTES (Sab Protected)

### 3.1 Get All Users (Admin Only)
```
GET  http://localhost:5000/api/users
Auth: Bearer <admin_token>
Body: None
```

### 3.2 Get Single User
```
GET  http://localhost:5000/api/users/<user_id>
Auth: Bearer <token>
Body: None
```

### 3.3 Update User Profile (Self)
```
PATCH  http://localhost:5000/api/users/<user_id>
Auth: Bearer <token>
Body (JSON):
{
  "name": "Updated Name",
  "phone": "03009876543",
  "city": "Karachi"
}
```

### 3.4 Change User Role (Admin Only)
```
PATCH  http://localhost:5000/api/users/<user_id>/role
Auth: Bearer <admin_token>
Body (JSON):
{
  "role": "admin"
}
```
Valid roles: `user`, `donor`, `admin`

### 3.5 Delete User (Admin Only)
```
DELETE  http://localhost:5000/api/users/<user_id>
Auth: Bearer <admin_token>
Body: None
```

---

## 4. DONOR ROUTES

### 4.1 Search/Get All Donors (Public)
```
GET  http://localhost:5000/api/donors
Auth: None
Body: None

Optional Query Params:
GET  http://localhost:5000/api/donors?bloodGroup=O%2B&city=Lahore&page=1&limit=10
```
Note: `O+` ko URL mai `O%2B` likho, `A+` ko `A%2B`, etc.

### 4.2 Register as Donor
```
POST  http://localhost:5000/api/donors/register
Auth: Bearer <token>
Body (JSON):
{
  "bloodGroup": "O+",
  "city": "Lahore",
  "age": 25,
  "weight": 65,
  "medicalConditions": "None"
}
```
Blood groups: `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`

### 4.3 Get My Donor Profile
```
GET  http://localhost:5000/api/donors/my/profile
Auth: Bearer <token>
Body: None
```

### 4.4 Toggle My Availability
```
PATCH  http://localhost:5000/api/donors/my/availability
Auth: Bearer <token>
Body: None
```

### 4.5 Get Donor by ID (Public)
```
GET  http://localhost:5000/api/donors/<donor_id>
Auth: None
Body: None
```

### 4.6 Update Donor Profile
```
PATCH  http://localhost:5000/api/donors/<donor_id>
Auth: Bearer <token>
Body (JSON):
{
  "bloodGroup": "A+",
  "city": "Islamabad",
  "age": 30
}
```

### 4.7 Record Donation (Admin Only)
```
PATCH  http://localhost:5000/api/donors/<donor_id>/record-donation
Auth: Bearer <admin_token>
Body: None
```

---

## 5. BLOOD REQUEST ROUTES (Sab Protected)

### 5.1 Create Blood Request
```
POST  http://localhost:5000/api/requests
Auth: Bearer <token>
Body (JSON):
{
  "bloodGroup": "B+",
  "units": 2,
  "hospital": "Mayo Hospital",
  "city": "Lahore",
  "urgency": "urgent",
  "patientName": "Ali Khan",
  "contactPhone": "03001112233",
  "notes": "Needed for surgery"
}
```
Urgency values: `normal`, `urgent`, `critical`

### 5.2 Get My Requests
```
GET  http://localhost:5000/api/requests/my
Auth: Bearer <token>
Body: None
```

### 5.3 Get All Requests (Admin Only)
```
GET  http://localhost:5000/api/requests
Auth: Bearer <admin_token>
Body: None

Optional Query Params:
GET  http://localhost:5000/api/requests?bloodGroup=B%2B&status=pending&urgency=urgent&page=1&limit=10
```

### 5.4 Get Request by ID
```
GET  http://localhost:5000/api/requests/<request_id>
Auth: Bearer <token>
Body: None
```

### 5.5 Update Request Status (Admin Only)
```
PATCH  http://localhost:5000/api/requests/<request_id>/status
Auth: Bearer <admin_token>
Body (JSON):
{
  "status": "fulfilled"
}
```
Status values: `pending`, `fulfilled`, `cancelled`

### 5.6 Delete Request (Admin Only)
```
DELETE  http://localhost:5000/api/requests/<request_id>
Auth: Bearer <admin_token>
Body: None
```

---

## 6. BLOOD BANK ROUTES

### 6.1 Get Inventory (Public)
```
GET  http://localhost:5000/api/bloodbank/inventory
Auth: None
Body: None
```

### 6.2 Set Stock (Admin Only)
```
PATCH  http://localhost:5000/api/bloodbank/inventory/O+
Auth: Bearer <admin_token>
Body (JSON):
{
  "units": 50
}
```

### 6.3 Adjust Stock (Admin Only)
```
PATCH  http://localhost:5000/api/bloodbank/inventory/O+/adjust
Auth: Bearer <admin_token>
Body (JSON):
{
  "delta": -5
}
```
Positive = add, Negative = subtract

---

## 7. NOTIFICATION ROUTES (Sab Protected)

### 7.1 Get My Notifications
```
GET  http://localhost:5000/api/notifications/my
Auth: Bearer <token>
Body: None
```

### 7.2 Mark All as Read
```
PATCH  http://localhost:5000/api/notifications/read-all
Auth: Bearer <token>
Body: None
```

### 7.3 Mark One as Read
```
PATCH  http://localhost:5000/api/notifications/<notification_id>/read
Auth: Bearer <token>
Body: None
```

### 7.4 Delete Notification
```
DELETE  http://localhost:5000/api/notifications/<notification_id>
Auth: Bearer <token>
Body: None
```

### 7.5 Send Notification (Admin Only)
```
POST  http://localhost:5000/api/notifications
Auth: Bearer <admin_token>
Body (JSON):
{
  "recipientId": "<user_id>",
  "type": "general",
  "title": "Welcome!",
  "message": "Thanks for joining Life Drops"
}
```
Types: `request_created`, `request_fulfilled`, `request_cancelled`, `donor_match`, `general`

---

## TESTING ORDER (Step by Step)

1. `GET /health` — server check
2. `POST /api/auth/register` — naya user banao
3. `POST /api/auth/login` — login karo, TOKEN copy karo
4. `GET /api/auth/me` — token test karo
5. `POST /api/donors/register` — donor ban jao
6. `GET /api/donors` — donors list dekho
7. `POST /api/requests` — blood request banao
8. `GET /api/requests/my` — apni requests dekho
9. `GET /api/bloodbank/inventory` — blood bank stock dekho
10. `GET /api/notifications/my` — notifications dekho

### Admin banne ke liye:
MongoDB Compass ya Shell mai yeh run karo:
```
db.users.updateOne({ email: "laiba@example.com" }, { $set: { role: "admin" } })
```
Phir dobara login karo — naya admin token milega.

---

**Total Routes: 25**
| Module        | Count |
|---------------|-------|
| Health        | 1     |
| Auth          | 4     |
| Users         | 5     |
| Donors        | 7     |
| Requests      | 6     |
| Blood Bank    | 3     |
| Notifications | 5     |
