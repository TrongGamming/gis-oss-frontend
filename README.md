# Hệ Thống Phân Tích Địa Lý & Quản Lý Cửa Hàng - Giao Diện (gis-oss-frontend)

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)

gis-oss-frontend là giao diện người dùng của hệ thống Phân tích Địa lý & Quản lý Cửa hàng Thông minh (GIS-OSS). Dự án tích hợp các API bản đồ tương tác phục vụ việc định vị chi nhánh, phân tích đánh giá mức độ phù hợp của vị trí mở cửa hàng (`suitability check`), kết hợp cùng một Dashboard quản trị chuỗi cung ứng mạnh mẽ.

---

<details>
<summary>🇬🇧 Click to view English Version</summary>

# GIS-based Store & Inventory Management System - Frontend (gis-oss-frontend)

This is the interactive frontend interface of the GIS-OSS ecosystem. The project leverages GIS Mapping APIs for branch locator tracking, geographical location viability checks (`suitability check`), and integrates a robust Admin Dashboard to manage products, categories, stocks, and sales.

</details>

---

## 🚀 Các Tính Năng Nổi Bật (Key Features)

*   **Bản Đồ GIS Tương Tác (Interactive GIS Map)**:
    *   Tích hợp bản đồ trực quan (`StoreMapContent`) cho khách hàng định vị hệ thống chi nhánh và cửa hàng.
    *   Công cụ chọn vị trí bản đồ trực quan (`MapPicker`) hỗ trợ cập nhật vị trí tọa độ địa lý (Kinh độ/Vĩ độ) của các cửa hàng.
*   **Đánh Giá Vị Trí Mở Cửa Hàng (GIS Suitability Tool)**: Giao diện phân tích địa lý giúp tính toán và đánh giá mức độ phù hợp của tọa độ được chọn để mở cửa hàng mới dựa trên khoảng cách và các yếu tố môi trường.
*   **Hệ Thống Admin Dashboard Toàn Diện**:
    *   **Quản lý chi nhánh (`Branches`)**: Cập nhật thông tin chi nhánh, gán tọa độ địa lý.
    *   **Quản lý kho hàng (`Stocks`)**: Theo dõi tồn kho biến động tại từng chi nhánh theo thời gian thực.
    *   **Quản lý Danh mục (`Categories`) & Sản phẩm (`Products`)**: Phân loại và cập nhật thông tin sản phẩm.
    *   **Quản lý Đơn hàng (`Orders`) & Người dùng (`Users`)**.
*   **Kiến trúc Next.js App Router**: Quản lý route tối ưu, ứng dụng kỹ thuật Dynamic Routing và Context Provider để quản lý state giỏ hàng/authentication an toàn.

---

<details>
<summary>🇬🇧 Click to view English Version</summary>

## 🚀 Key Features

*   **Interactive GIS Map**:
    *   Interactive store locators (`StoreMapContent`) allowing customers to scan and pinpoint nearby store coordinates.
    *   `MapPicker` integrations enabling admin staff to dynamically set and update geographic attributes (latitudes & longitudes) of retail spots.
*   **Location Suitability Assessment**: A map-based utility interface communicating with the GIS backend to calculate and grade location expansion viability using geographic criteria.
*   **All-in-One Admin Dashboard**:
    *   *Branches*: Add/edit regional retail nodes.
    *   *Stocks*: Check real-time stock allocations per branch.
    *   *Categories & Products*: Catalog setups.
    *   *Orders & Users*: Manage checkout history and profiles.
*   **Next.js App Router Architecture**: Leverages React Server Components, server-side data pre-fetching, dynamic layout boundaries, and clean context states.

</details>

---

## 📁 Cấu Trúc Thư Mục (Folder Structure)

```text
app/
├── (admin)/             # Các trang quản trị hệ thống (nhánh, sản phẩm, đơn hàng, kho)
├── (client)/            # Các trang phục vụ khách hàng (giỏ hàng, checkout, bản đồ GIS)
│   └── gis/             # Giao diện bản đồ GIS và công cụ suitability
├── contexts/            # Context quản trị State (AuthContext, CartContext...)
├── features/            # Đóng gói logic theo chức năng (Sản phẩm, Người dùng...)
├── shared/              # Thư viện dùng chung (Components, Axios instance, Types)
└── public/              # Tài nguyên hình ảnh, icons tĩnh
```

---

<details>
<summary>🇬🇧 Click to view English Version</summary>

## 📁 Folder Structure

```text
app/
├── (admin)/             # Administrative dashboards (branches, products, orders, stocks)
├── (client)/            # Customer interfaces (checkout, store maps, GIS tools)
│   └── gis/             # Map locators and suitability widgets
├── contexts/            # React Context providers (Auth, Cart, theme settings)
├── features/            # Feature-sliced source modules (products, user auth)
├── shared/              # Shared assets (molecules, hooks, APIs helpers, types)
└── public/              # Static media files and vectors
```

</details>

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

*   **Framework**: Next.js (App Router) / React 18+
*   **Ngôn ngữ**: TypeScript
*   **Styling**: Tailwind CSS
*   **Thư viện UI**: Shadcn/UI (components.json)
*   **Bản đồ**: Leaflet / Google Maps API (tùy chỉnh cho MapPicker và StoreMap)

---

<details>
<summary>🇬🇧 Click to view English Version</summary>

## 🛠️ Tech Stack

*   **Framework**: Next.js (App Router) / React 18+
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS
*   **UI Elements**: Shadcn/UI (components.json)
*   **Mapping**: Leaflet / Google Maps APIs for GIS integrations

</details>

---

## 💻 Hướng Dẫn Cài Đặt (Installation)

1.  **Cấu hình môi trường**:
    Tạo tệp `.env.local` ở thư mục gốc và khai báo thông tin kết nối API:
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:8000
    NEXT_PUBLIC_MAP_API_KEY=YOUR_MAPS_API_KEY
    ```
2.  **Cài đặt các gói phụ thuộc**:
    ```bash
    npm install
    ```
3.  **Chạy ứng dụng trong môi trường phát triển**:
    ```bash
    npm run dev
    ```
    Truy cập ứng dụng tại: `http://localhost:3000`.

---

<details>
<summary>🇬🇧 Click to view English Version</summary>

## 💻 Installation

1.  **Configuration**:
    Create `.env.local` in the root directory:
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:8000
    NEXT_PUBLIC_MAP_API_KEY=YOUR_MAPS_API_KEY
    ```
2.  **Dependencies Setup**:
    ```bash
    npm install
    ```
3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Access the application at: `http://localhost:3000`.

</details>
