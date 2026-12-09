package org.example.dillaride.core.contract

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Fare-related and passenger-request model shapes defined by docs/CONTRACT.md.
 * Fare values are provided by the server; this file does not calculate them.
 */
@Serializable
data class Location(
    val lat: Double,
    val lng: Double
)

@Serializable
data class EstimateFareRequest(
    val pickup: Location,
    val destination: Location
)

@Serializable
data class MeetingPoint(
    val id: String,
    val name: String,
    val location: Location,
    @SerialName("distance_meters")
    val distanceMeters: Int
)

@Serializable
enum class ZoneIssueCode {
    IN_RESTRICTED_ZONE,
    ON_BANNED_ROAD
}

@Serializable
data class ZoneIssue(
    val code: ZoneIssueCode,
    @SerialName("zone_name")
    val zoneName: String,
    @SerialName("suggested_meeting_points")
    val suggestedMeetingPoints: List<MeetingPoint>
)

@Serializable
data class EstimateFareResponse(
    @SerialName("distance_meters")
    val distanceMeters: Int,
    @SerialName("fare_santim")
    val fareSantim: Int,
    @SerialName("fare_config_version")
    val fareConfigVersion: Int,
    @SerialName("pickup_issue")
    val pickupIssue: ZoneIssue?,
    @SerialName("destination_issue")
    val destinationIssue: ZoneIssue?
)

@Serializable
data class RideLocation(
    val lat: Double,
    val lng: Double,
    val address: String,
    @SerialName("meeting_point_id")
    val meetingPointId: String? = null
)

@Serializable
data class RequestRideRequest(
    @SerialName("request_id")
    val requestId: String,
    val pickup: RideLocation,
    val destination: RideLocation,
    @SerialName("expected_fare_santim")
    val expectedFareSantim: Int,
    @SerialName("previous_ride_id")
    val previousRideId: String? = null
)

@Serializable
data class RequestRideResponse(
    @SerialName("ride_id")
    val rideId: String,
    @SerialName("fare_santim")
    val fareSantim: Int
)

@Serializable
data class RateDriverRequest(
    @SerialName("ride_id")
    val rideId: String,
    val stars: Int
)

@Serializable
enum class OfferStatus {
    OFFERED,
    ACCEPTED,
    REJECTED,
    TIMED_OUT,
    CANCELLED
}

@Serializable
enum class Role {
    PASSENGER,
    DRIVER,
    ADMIN
}

@Serializable
enum class UserStatus {
    ACTIVE,
    BLOCKED
}

@Serializable
enum class DriverApproval {
    PENDING,
    APPROVED,
    REJECTED
}

@Serializable
enum class DriverAvailability {
    OFFLINE,
    READY,
    ON_RIDE,
    PAYMENT_PENDING
}

@Serializable
enum class RideStatus {
    REQUESTED,
    SEARCHING,
    DRIVER_ACCEPTED,
    ARRIVED_AT_PICKUP,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED,
    NO_DRIVER_FOUND,
    EXPIRED
}

@Serializable
enum class CancelledBy {
    PASSENGER,
    DRIVER,
    ADMIN,
    SYSTEM
}

@Serializable
enum class CancelReason {
    PASSENGER_CHANGED_MIND,
    DRIVER_UNAVAILABLE,
    PASSENGER_NO_SHOW,
    SAFETY,
    OTHER
}

@Serializable
enum class CompletedBy {
    DRIVER,
    PASSENGER
}

@Serializable
enum class PaymentStatus {
    PENDING_DRIVER_CONFIRMATION,
    PAID,
    DISPUTED
}

@Serializable
enum class DisputeType {
    PASSENGER_REPORT,
    DRIVER_DIFFERENCE
}

@Serializable
enum class DisputeStatus {
    OPEN,
    RESOLVED
}

@Serializable
enum class DisputeOutcome {
    FULL_FARE_CONFIRMED,
    REDUCED_FARE_CONFIRMED,
    DRIVER_AT_FAULT
}

@Serializable
enum class StatementStatus {
    UNPAID,
    PAID
}

@Serializable
enum class ZoneType {
    AREA,
    ROAD
}

@Serializable
enum class SosStatus {
    OPEN,
    ACKNOWLEDGED,
    RESOLVED
}

@Serializable
enum class SosRaisedBy {
    PASSENGER,
    DRIVER,
    SYSTEM
}

@Serializable
enum class SosTrigger {
    USER_BUTTON,
    SAFETY_CHECK_NO_RESPONSE,
    LONG_STOP,
    DISCONNECT_TIMEOUT
}

@Serializable
enum class SosOutcome {
    SAFE,
    POLICE_CONTACTED,
    AMBULANCE_CONTACTED,
    FALSE_ALARM,
    OTHER
}
