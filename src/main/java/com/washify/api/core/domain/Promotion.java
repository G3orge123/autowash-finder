package com.washify.api.core.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "promotions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Promotion extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "station_id")
    private WashStation station;

    private String title;

    @Column(name = "discount_percent")
    private Integer discountPercent;

    private LocalDate startDate;
    private LocalDate endDate;
}
