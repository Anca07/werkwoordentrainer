package nl.werkwoordentrainer.review;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByClientIdIn(Collection<UUID> clientIds);

    List<Review> findByLearnerId(UUID learnerId);
}
