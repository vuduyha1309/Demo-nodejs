// ============================================================================
// TỔNG HỢP DEMO: BẤT ĐỒNG BỘ, EVENT LOOP & NON-BLOCKING I/O TRONG JAVASCRIPT
// ============================================================================

// Hàm tiện ích giả lập tác vụ I/O bất đồng bộ (trả về Promise)
function fakeIO(taskName, delayMs, resultData = null) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ taskName, delayMs, data: resultData || `Kết quả từ ${taskName}` });
        }, delayMs);
    });
}

// ============================================================================
// PHẦN 1: CƠ CHẾ BẤT ĐỒNG BỘ CƠ BẢN VỚI SETTIMEOUT
// ============================================================================
function demoBasicAsync() {
    console.log("\n--- 1. BẤT ĐỒNG BỘ CƠ BẢN ---");
    console.log("1. Bắt đầu");

    setTimeout(() => {
        console.log("2. Đang tải dữ liệu... (chạy sau 1 giây)");
    }, 1000);

    console.log("3. Kết thúc");
}

// ============================================================================
// PHẦN 2: SO SÁNH SERVER NON-BLOCKING (EVENT LOOP) VS BLOCKING I/O
// ============================================================================

// 2A. Mô hình Non-blocking I/O + Event Loop (Node.js)
function handleRequestNonBlocking(user, dbDelayMs) {
    console.log(`[0ms] Nhận request từ ${user} -> Gửi lệnh query DB (${dbDelayMs}ms)`);

    setTimeout(() => {
        console.log(`[${dbDelayMs}ms] Event Loop nhặt kết quả của ${user} -> Trả response!`);
    }, dbDelayMs);

    console.log(`[0ms] Main Thread rảnh tay sau khi tiếp nhận ${user}`);
}

function demoNonBlockingServer() {
    console.log("\n--- 2A. SERVER NON-BLOCKING I/O + EVENT LOOP ---");
    console.log("=== SERVER BẮT ĐẦU NHẬN 3 REQUEST CÙNG LÚC ===");

    handleRequestNonBlocking("User A (Chậm)", 1500);
    handleRequestNonBlocking("User B (Nhanh)", 300);
    handleRequestNonBlocking("User C (Vừa)", 800);

    console.log("=== MAIN THREAD ĐÃ NHẬN XONG CẢ 3, ĐANG RẢNH RỖI ===");
}

// 2B. Mô hình Single-Threaded Blocking I/O (Không có Event Loop)
function blockingDatabaseQuery(delayMs) {
    const start = Date.now();
    while (Date.now() - start < delayMs) {
        // Khóa cứng luồng chính để chờ I/O
    }
}

function handleRequestBlocking(user, dbDelayMs, arrivalTime) {
    console.log(`[${Date.now() - arrivalTime}ms] Nhận request từ ${user} -> Đang đứng chờ DB (${dbDelayMs}ms)...`);
    blockingDatabaseQuery(dbDelayMs);
    console.log(`[${Date.now() - arrivalTime}ms] Xong ${user} -> Trả response!`);
}

function demoBlockingServer() {
    console.log("\n--- 2B. SERVER BLOCKING I/O (KHÔNG CÓ EVENT LOOP) ---");
    const serverStartTime = Date.now();

    handleRequestBlocking("User A (Chậm)", 1500, serverStartTime);
    handleRequestBlocking("User B (Nhanh)", 300, serverStartTime);
    handleRequestBlocking("User C (Vừa)", 800, serverStartTime);

    console.log(`[${Date.now() - serverStartTime}ms] === TẤT CẢ HOÀN TẤT ===`);
}

// ============================================================================
// PHẦN 3: 3 THẾ HỆ CÚ PHÁP BẤT ĐỒNG BỘ (CALLBACK -> PROMISE -> ASYNC/AWAIT)
// ============================================================================

// Giả lập các bước phụ thuộc nhau: Login -> GetUserInfo -> GetOrders
function loginCallback(username, cb) {
    setTimeout(() => cb(null, `token_cua_${username}`), 200);
}
function getUserCallback(token, cb) {
    setTimeout(() => cb(null, { id: 101, token }), 200);
}
function getOrdersCallback(userId, cb) {
    setTimeout(() => cb(null, [`Order_1_of_${userId}`, `Order_2_of_${userId}`]), 200);
}

// 3A. Thế hệ 1: Callback
function demoCallback() {
    console.log("\n--- 3A. THẾ HỆ 1: CALLBACK ---");
    loginCallback("duy", (err, token) => {
        if (err) return console.error(err);
        getUserCallback(token, (err, user) => {
            if (err) return console.error(err);
            getOrdersCallback(user.id, (err, orders) => {
                if (err) return console.error(err);
                console.log("[Callback] Danh sách đơn hàng:", orders);
            });
        });
    });
}

// Các hàm trả về Promise cho 3B và 3C
const loginPromise = (username) => fakeIO("Login", 200, `token_cua_${username}`);
const getUserPromise = (token) => fakeIO("GetUser", 200, { id: 101, token });
const getOrdersPromise = (userId) => fakeIO("GetOrders", 200, [`Order_1_of_${userId}`, `Order_2_of_${userId}`]);

// 3B. Thế hệ 2: Promise Chaining
function demoPromise() {
    console.log("\n--- 3B. THẾ HỆ 2: PROMISE ---");
    loginPromise("duy")
        .then((res) => getUserPromise(res.data))
        .then((res) => getOrdersPromise(res.data.id))
        .then((res) => {
            console.log("[Promise] Danh sách đơn hàng:", res.data);
        })
        .catch((err) => {
            console.error("Có lỗi xảy ra:", err);
        });
}

// 3C. Thế hệ 3: Async / Await
async function demoAsyncAwait() {
    console.log("\n--- 3C. THẾ HỆ 3: ASYNC / AWAIT ---");
    try {
        const loginRes = await loginPromise("duy");
        const userRes = await getUserPromise(loginRes.data);
        const ordersRes = await getOrdersPromise(userRes.data.id);

        console.log("[Async/Await] Danh sách đơn hàng:", ordersRes.data);
    } catch (err) {
        console.error("Có lỗi xảy ra:", err);
    }
}

// ============================================================================
// GỌI HÀM CHẠY DEMO (BỎ COMMENT HÀM BẠN MUỐN CHẠY THỬ)
// ============================================================================
// demoBasicAsync();
// demoNonBlockingServer();
// demoBlockingServer();
// demoCallback();
// demoPromise();
// demoAsyncAwait();

