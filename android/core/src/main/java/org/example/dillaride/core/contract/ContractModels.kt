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
