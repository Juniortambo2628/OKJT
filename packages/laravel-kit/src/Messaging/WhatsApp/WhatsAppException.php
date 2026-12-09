<?php

namespace Okjt\Kit\Messaging\WhatsApp;

use RuntimeException;

/** A WhatsApp message that wasn't sent, with Meta's reason. */
class WhatsAppException extends RuntimeException {}
