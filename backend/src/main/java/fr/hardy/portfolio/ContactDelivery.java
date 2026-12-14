package fr.hardy.portfolio;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import static fr.hardy.portfolio.PortfolioContent.ContactInput;

@Service
class ContactDelivery {
    private static final Logger log = LoggerFactory.getLogger(ContactDelivery.class);

    private final ObjectProvider<JavaMailSender> senderProvider;
    private final String senderAddress;
    private final String recipientAddress;

    ContactDelivery(ObjectProvider<JavaMailSender> senderProvider,
                    @Value("${portfolio.mail.from:${spring.mail.username:}}") String senderAddress,
                    @Value("${portfolio.mail.to:}") String recipientAddress) {
        this.senderProvider = senderProvider;
        this.senderAddress = senderAddress;
        this.recipientAddress = recipientAddress;
    }

    void notifyOwner(ContactInput contact, String profileEmail) {
        var sender = senderProvider.getIfAvailable();
        if (sender == null || senderAddress.isBlank()) return;

        var mail = new SimpleMailMessage();
        mail.setFrom(senderAddress);
        mail.setTo(recipientAddress.isBlank() ? profileEmail : recipientAddress);
        mail.setReplyTo(contact.email());
        mail.setSubject("Message depuis le portfolio");
        mail.setText(contact.name() + " <" + contact.email() + ">\n\n" + contact.message());
        try {
            sender.send(mail);
        } catch (MailException error) {
            log.warn("La notification e-mail a échoué. Le message est enregistré dans l’administration.");
        }
    }
}
