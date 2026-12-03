// Սպասված (կլիենտի) սխալ՝ HTTP կարգավիճակով։ Միասնական կերպով մշակվում է errorHandler-ում։
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.name = "HttpError";
        this.status = status;
    }
}

module.exports = HttpError;
